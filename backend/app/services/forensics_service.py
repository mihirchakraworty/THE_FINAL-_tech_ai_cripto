"""
Cryptocurrency Forensics Service:
- Multi-chain address and transaction hash validation (Bitcoin, Ethereum, BNB Chain, Polygon)
- Optional live blockchain API integration (Blockstream / Etherscan-family explorers) via httpx
- Clearly labeled simulated BTC & ETH investigation scenarios when live APIs are not configured
- Curated exchange address attribution (never falsely labels unknown wallets)
- Transparent rule-based risk scoring with plain-English explanations
- Pure-Python binary PDF forensic report generator
"""

import os
import re
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Tuple
import httpx

SUPPORTED_NETWORKS: Dict[str, Dict[str, Any]] = {
    "bitcoin": {
        "id": "bitcoin",
        "name": "Bitcoin",
        "symbol": "BTC",
        "addressFormat": "bc1..., 1..., or 3...",
        "txFormat": "64 hex characters (no 0x)",
    },
    "ethereum": {
        "id": "ethereum",
        "name": "Ethereum",
        "symbol": "ETH",
        "addressFormat": "0x + 40 hex characters",
        "txFormat": "0x + 64 hex characters",
        "explorerEnv": "ETHERSCAN_API_KEY",
        "explorerBase": "https://api.etherscan.io/api",
    },
    "bnb": {
        "id": "bnb",
        "name": "BNB Chain",
        "symbol": "BNB",
        "addressFormat": "0x + 40 hex characters",
        "txFormat": "0x + 64 hex characters",
        "explorerEnv": "BSCSCAN_API_KEY",
        "explorerBase": "https://api.bscscan.com/api",
    },
    "polygon": {
        "id": "polygon",
        "name": "Polygon",
        "symbol": "MATIC",
        "addressFormat": "0x + 40 hex characters",
        "txFormat": "0x + 64 hex characters",
        "explorerEnv": "POLYGONSCAN_API_KEY",
        "explorerBase": "https://api.polygonscan.com/api",
    },
}

# Curated dataset of well-known public exchange hot wallets (lowercase keys).
# Unknown addresses are NEVER labeled as exchanges.
KNOWN_EXCHANGES: Dict[str, Dict[str, str]] = {
    "0x3f5ce5fbfe3e9af3971dd833d26ba9b5c936f0be": {
        "exchange": "Binance",
        "label": "Binance Hot Wallet 1",
        "category": "Centralized Exchange",
        "kycRequired": "Yes",
    },
    "0x28c6c06298d514db089934071355e5743bf21d60": {
        "exchange": "Binance",
        "label": "Binance Hot Wallet 14",
        "category": "Centralized Exchange",
        "kycRequired": "Yes",
    },
    "0x71660c4005ba85c37ccec55d0c4493e66fe775d3": {
        "exchange": "Coinbase",
        "label": "Coinbase Hot Wallet 1",
        "category": "Centralized Exchange",
        "kycRequired": "Yes",
    },
    "0x2910543af39aba0cd09dbb2d50200b3e800a63d2": {
        "exchange": "Kraken",
        "label": "Kraken Exchange Wallet",
        "category": "Centralized Exchange",
        "kycRequired": "Yes",
    },
    "bc1qm34lsc65zpw79lxes69zkqmk6ee3ewf0j77s3h": {
        "exchange": "Binance",
        "label": "Binance BTC Cold/Hot Pool",
        "category": "Centralized Exchange",
        "kycRequired": "Yes",
    },
    "34xp4vrocgjym3xr7ycvpfhocnxv4twseo": {
        "exchange": "Binance",
        "label": "Binance BTC Reserve Wallet",
        "category": "Centralized Exchange",
        "kycRequired": "Yes",
    },
}

# Known flagged / high-risk addresses from seeded cases & forensic watchlists
KNOWN_FLAGGED: Dict[str, Dict[str, str]] = {
    "0x742d35cc6634c0532925a3b844bc454e4438f44e": {
        "tag": "Phishing Liquidity Drainer",
        "severity": "HIGH",
        "source": "CryptoTrace Seeded Watchlist (CASE-2026-8901)",
    },
    "0x1111111254fb6c44bac0bed2854e76f90643097d": {
        "tag": "Suspected Scam Aggregation Router",
        "severity": "CRITICAL",
        "source": "CryptoTrace Seeded Watchlist (CASE-2026-8905)",
    },
    "0x89205a3a3b2a69de6dbf7f01ed13b2108b2c43e7": {
        "tag": "SIM-Swap Incident Recipient",
        "severity": "HIGH",
        "source": "CryptoTrace Seeded Watchlist (CASE-2026-8903)",
    },
    "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh": {
        "tag": "Ransomware Laundering Cluster",
        "severity": "CRITICAL",
        "source": "CryptoTrace Seeded Watchlist (CASE-2026-8902)",
    },
}

BTC_BECH32_RE = re.compile(r"^bc1[a-z0-9]{25,62}$")
BTC_LEGACY_RE = re.compile(r"^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$")
EVM_ADDR_RE = re.compile(r"^0x[a-fA-F0-9]{40}$")
BTC_TX_RE = re.compile(r"^[a-fA-F0-9]{64}$")
EVM_TX_RE = re.compile(r"^0x[a-fA-F0-9]{64}$")


def normalize_network(network: str) -> str:
    key = (network or "").strip().lower()
    aliases = {
        "btc": "bitcoin",
        "bitcoin": "bitcoin",
        "eth": "ethereum",
        "ethereum": "ethereum",
        "bnb": "bnb",
        "bnb chain": "bnb",
        "bnb smart chain": "bnb",
        "bsc": "bnb",
        "matic": "polygon",
        "polygon": "polygon",
        "pol": "polygon",
    }
    if key not in aliases:
        raise ValueError(
            f"Unsupported network '{network}'. Choose from: Bitcoin, Ethereum, BNB Chain, Polygon."
        )
    return aliases[key]


def validate_wallet_address(address: str, network: str) -> Tuple[bool, str]:
    addr = (address or "").strip()
    net = normalize_network(network)
    if not addr:
        return False, "Wallet address is required."

    if net == "bitcoin":
        if BTC_BECH32_RE.match(addr) or BTC_LEGACY_RE.match(addr):
            return True, "Valid Bitcoin address."
        return (
            False,
            "Invalid Bitcoin address. Expected Bech32 (bc1...) or Base58 (1... / 3...).",
        )

    if EVM_ADDR_RE.match(addr):
        return True, f"Valid {SUPPORTED_NETWORKS[net]['name']} address."
    return (
        False,
        f"Invalid {SUPPORTED_NETWORKS[net]['name']} address. Expected 0x followed by 40 hexadecimal characters.",
    )


def validate_tx_hash(tx_hash: str, network: str) -> Tuple[bool, str]:
    h = (tx_hash or "").strip()
    net = normalize_network(network)
    if not h:
        return False, "Transaction hash is required."

    if net == "bitcoin":
        if BTC_TX_RE.match(h):
            return True, "Valid Bitcoin transaction hash."
        return False, "Invalid Bitcoin TX hash. Expected 64 hexadecimal characters (without 0x)."

    if EVM_TX_RE.match(h):
        return True, f"Valid {SUPPORTED_NETWORKS[net]['name']} transaction hash."
    return (
        False,
        f"Invalid {SUPPORTED_NETWORKS[net]['name']} TX hash. Expected 0x followed by 64 hexadecimal characters.",
    )


def identify_address(address: str) -> Dict[str, Any]:
    """Identifies known exchanges and flagged watchlists. Never guesses unknown wallets."""
    key = (address or "").strip().lower()
    exchange = KNOWN_EXCHANGES.get(key)
    flagged = KNOWN_FLAGGED.get(key)
    return {
        "address": address.strip(),
        "isKnownExchange": exchange is not None,
        "exchange": exchange["exchange"] if exchange else None,
        "exchangeLabel": exchange["label"] if exchange else "Unknown / Unattributed Wallet",
        "isFlagged": flagged is not None,
        "flaggedTag": flagged["tag"] if flagged else None,
        "flaggedSource": flagged["source"] if flagged else None,
    }


def calculate_transparent_risk(
    address: str,
    transactions: List[Dict[str, Any]],
    connected_exchanges: List[Dict[str, Any]],
) -> Dict[str, Any]:
    """
    Transparent rule-based risk engine. Every point is backed by an explicit, auditable rule.
    """
    reasons: List[Dict[str, Any]] = []
    score = 10  # Baseline network exposure

    addr_info = identify_address(address)
    if addr_info["isFlagged"]:
        score += 45
        reasons.append(
            {
                "rule": "Watchlist Match",
                "points": 45,
                "severity": "high",
                "detail": f"Target address matches flagged entity: {addr_info['flaggedTag']} ({addr_info['flaggedSource']}).",
            }
        )

    flagged_counterparties = {
        cp
        for tx in transactions
        for cp in (tx.get("from", ""), tx.get("to", ""))
        if cp.lower() != address.lower() and cp.lower() in KNOWN_FLAGGED
    }
    if flagged_counterparties:
        score += 25
        reasons.append(
            {
                "rule": "Flagged Counterparty Exposure",
                "points": 25,
                "severity": "high",
                "detail": f"Direct transfers detected with {len(flagged_counterparties)} flagged wallet(s).",
            }
        )

    if len(transactions) >= 4:
        score += 15
        reasons.append(
            {
                "rule": "Rapid Transfer Velocity",
                "points": 15,
                "severity": "medium",
                "detail": f"{len(transactions)} transactions observed in recent investigation window.",
            }
        )

    high_value_tx = any(float(tx.get("amountNumeric", 0)) >= 1.5 for tx in transactions)
    if high_value_tx:
        score += 10
        reasons.append(
            {
                "rule": "High-Value Movement",
                "points": 10,
                "severity": "medium",
                "detail": "One or more transfers exceed the 1.5 native-unit review threshold.",
            }
        )

    if connected_exchanges:
        score += 5
        ex_names = ", ".join(sorted({e["exchange"] for e in connected_exchanges}))
        reasons.append(
            {
                "rule": "Centralized Exchange Exit Link",
                "points": 5,
                "severity": "low",
                "detail": f"Funds interact with attributed exchange wallet(s): {ex_names}.",
            }
        )

    if not reasons:
        reasons.append(
            {
                "rule": "Baseline Screening",
                "points": 10,
                "severity": "low",
                "detail": "No watchlist matches or high-velocity anomalies detected in the inspected sample.",
            }
        )

    final_score = min(100, score)
    if final_score >= 80:
        level = "Critical"
    elif final_score >= 60:
        level = "High"
    elif final_score >= 35:
        level = "Medium"
    else:
        level = "Low"

    return {
        "riskScore": final_score,
        "riskLevel": level,
        "reasons": reasons,
    }


def _try_live_btc_wallet(address: str) -> Optional[Dict[str, Any]]:
    """Fetches real Bitcoin data from Blockstream API if ENABLE_LIVE_BLOCKCHAIN_API=true."""
    if os.getenv("ENABLE_LIVE_BLOCKCHAIN_API", "").lower() != "true":
        return None
    try:
        with httpx.Client(timeout=6.0) as client:
            info_res = client.get(f"https://blockstream.info/api/address/{address}")
            tx_res = client.get(f"https://blockstream.info/api/address/{address}/txs")
            if info_res.status_code != 200 or tx_res.status_code != 200:
                return None
            info = info_res.json()
            raw_txs = tx_res.json()[:8]

            chain_stats = info.get("chain_stats", {})
            funded = chain_stats.get("funded_txo_sum", 0)
            spent = chain_stats.get("spent_txo_sum", 0)
            balance_btc = (funded - spent) / 1e8

            txs: List[Dict[str, Any]] = []
            for tx in raw_txs:
                vin_addrs = [
                    v.get("prevout", {}).get("scriptpubkey_address", "")
                    for v in tx.get("vin", [])
                ]
                vout_items = tx.get("vout", [])
                direction = "outgoing" if address in vin_addrs else "incoming"
                total_sat = sum(v.get("value", 0) for v in vout_items)
                amount_btc = round(total_sat / 1e8, 6)
                to_addr = (
                    vout_items[0].get("scriptpubkey_address", "Unknown")
                    if vout_items
                    else "Unknown"
                )
                from_addr = vin_addrs[0] if vin_addrs and vin_addrs[0] else "Coinbase / Input"
                block_time = tx.get("status", {}).get("block_time")
                ts = (
                    datetime.fromtimestamp(block_time, tz=timezone.utc).strftime(
                        "%Y-%m-%d %H:%M UTC"
                    )
                    if block_time
                    else "Unconfirmed"
                )
                txs.append(
                    {
                        "txHash": tx.get("txid", ""),
                        "direction": direction,
                        "from": from_addr,
                        "to": to_addr,
                        "amount": f"{amount_btc} BTC",
                        "amountNumeric": amount_btc,
                        "timestamp": ts,
                        "status": "Confirmed" if tx.get("status", {}).get("confirmed") else "Pending",
                    }
                )

            return {
                "balance": f"{balance_btc:.6f} BTC",
                "transactions": txs,
                "dataSource": "LIVE_BLOCKCHAIN_API",
                "provider": "Blockstream Esplora REST API",
            }
    except Exception:
        return None


def _try_live_evm_wallet(address: str, network: str) -> Optional[Dict[str, Any]]:
    """Fetches real EVM wallet data if ENABLE_LIVE_BLOCKCHAIN_API=true and explorer API key is set."""
    if os.getenv("ENABLE_LIVE_BLOCKCHAIN_API", "").lower() != "true":
        return None
    net_cfg = SUPPORTED_NETWORKS[network]
    api_key = os.getenv(net_cfg.get("explorerEnv", ""), "").strip()
    if not api_key:
        return None
    try:
        base = net_cfg["explorerBase"]
        symbol = net_cfg["symbol"]
        with httpx.Client(timeout=6.0) as client:
            bal_res = client.get(
                base,
                params={
                    "module": "account",
                    "action": "balance",
                    "address": address,
                    "tag": "latest",
                    "apikey": api_key,
                },
            )
            tx_res = client.get(
                base,
                params={
                    "module": "account",
                    "action": "txlist",
                    "address": address,
                    "startblock": 0,
                    "endblock": 99999999,
                    "page": 1,
                    "offset": 8,
                    "sort": "desc",
                    "apikey": api_key,
                },
            )
            if bal_res.status_code != 200 or tx_res.status_code != 200:
                return None
            bal_json = bal_res.json()
            tx_json = tx_res.json()
            if str(bal_json.get("status")) != "1":
                return None

            wei = int(bal_json.get("result", "0"))
            balance_native = wei / 1e18
            raw_txs = tx_json.get("result", [])
            if not isinstance(raw_txs, list):
                raw_txs = []

            txs: List[Dict[str, Any]] = []
            for tx in raw_txs[:8]:
                val = int(tx.get("value", "0")) / 1e18
                from_addr = tx.get("from", "")
                to_addr = tx.get("to", "") or "Contract Creation"
                ts_raw = int(tx.get("timeStamp", "0"))
                ts = datetime.fromtimestamp(ts_raw, tz=timezone.utc).strftime(
                    "%Y-%m-%d %H:%M UTC"
                )
                txs.append(
                    {
                        "txHash": tx.get("hash", ""),
                        "direction": "outgoing"
                        if from_addr.lower() == address.lower()
                        else "incoming",
                        "from": from_addr,
                        "to": to_addr,
                        "amount": f"{val:.4f} {symbol}",
                        "amountNumeric": val,
                        "timestamp": ts,
                        "status": "Failed" if tx.get("isError") == "1" else "Confirmed",
                    }
                )

            return {
                "balance": f"{balance_native:.4f} {symbol}",
                "transactions": txs,
                "dataSource": "LIVE_BLOCKCHAIN_API",
                "provider": f"{net_cfg['name']} Explorer API",
            }
    except Exception:
        return None


def _build_simulated_wallet_data(address: str, network: str) -> Dict[str, Any]:
    """Generates realistic, clearly labeled SIMULATED transactions for demo testing without API keys."""
    net_cfg = SUPPORTED_NETWORKS[network]
    symbol = net_cfg["symbol"]

    if network == "bitcoin":
        txs = [
            {
                "txHash": "a1b2c3d4e5f678901234567890abcdef1234567890abcdef1234567890abcdef",
                "direction": "incoming",
                "from": "1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa",
                "to": address,
                "amount": "1.8500 BTC",
                "amountNumeric": 1.85,
                "timestamp": "2026-12-07 14:22 UTC",
                "status": "Confirmed",
            },
            {
                "txHash": "b2c3d4e5f678901234567890abcdef1234567890abcdef1234567890abcdef12",
                "direction": "outgoing",
                "from": address,
                "to": "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh",
                "amount": "0.9200 BTC",
                "amountNumeric": 0.92,
                "timestamp": "2026-12-07 15:04 UTC",
                "status": "Confirmed",
            },
            {
                "txHash": "c3d4e5f678901234567890abcdef1234567890abcdef1234567890abcdef1234",
                "direction": "outgoing",
                "from": address,
                "to": "bc1qm34lsc65zpw79lxes69zkqmk6ee3ewf0j77s3h",
                "amount": "0.6100 BTC",
                "amountNumeric": 0.61,
                "timestamp": "2026-12-07 16:19 UTC",
                "status": "Confirmed",
            },
            {
                "txHash": "d4e5f678901234567890abcdef1234567890abcdef1234567890abcdef123456",
                "direction": "incoming",
                "from": "3J98t1WpEZ73CNmQviecrnyiWrnqRhWNLy",
                "to": address,
                "amount": "0.2400 BTC",
                "amountNumeric": 0.24,
                "timestamp": "2026-12-08 08:11 UTC",
                "status": "Confirmed",
            },
        ]
        balance = "0.5600 BTC"
    else:
        txs = [
            {
                "txHash": "0x9f2a1c4b7e8d0123456789abcdef0123456789abcdef0123456789abcdef1101",
                "direction": "incoming",
                "from": "0x742d35Cc6634C0532925a3b844Bc454e4438f44e",
                "to": address,
                "amount": f"4.2500 {symbol}",
                "amountNumeric": 4.25,
                "timestamp": "2026-12-07 11:40 UTC",
                "status": "Confirmed",
            },
            {
                "txHash": "0x8e1b0a3c6d7f9012345678abcdef9012345678abcdef9012345678abcdef2202",
                "direction": "outgoing",
                "from": address,
                "to": "0x3f5CE5FBFe3E9af3971dD833D26bA9b5C936f0bE",
                "amount": f"2.1000 {symbol}",
                "amountNumeric": 2.1,
                "timestamp": "2026-12-07 12:05 UTC",
                "status": "Confirmed",
            },
            {
                "txHash": "0x7d0a9f2b5c6e8901234567abcdef8901234567abcdef8901234567abcdef3303",
                "direction": "outgoing",
                "from": address,
                "to": "0x71660c4005BA85c37ccec55d0C4493E66Fe775d3",
                "amount": f"1.4000 {symbol}",
                "amountNumeric": 1.4,
                "timestamp": "2026-12-07 13:15 UTC",
                "status": "Confirmed",
            },
            {
                "txHash": "0x6c9f8e1a4b5d7890123456abcdef7890123456abcdef7890123456abcdef4404",
                "direction": "outgoing",
                "from": address,
                "to": "0x89205A3A3b2A69De6Dbf7f01ED13B2108B2c43e7",
                "amount": f"0.5200 {symbol}",
                "amountNumeric": 0.52,
                "timestamp": "2026-12-08 09:30 UTC",
                "status": "Confirmed",
            },
        ]
        balance = f"1.8420 {symbol}"

    return {
        "balance": balance,
        "transactions": txs,
        "dataSource": "SIMULATED_DEMO",
        "provider": "CryptoTrace Simulated Forensics Dataset (No live API key configured)",
    }


def build_money_flow_graph(address: str, transactions: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Builds interactive graph nodes and edges from wallet transactions."""
    nodes_map: Dict[str, Dict[str, Any]] = {}
    edges: List[Dict[str, Any]] = []

    def add_node(addr: str, is_center: bool = False) -> str:
        key = addr.lower()
        if key not in nodes_map:
            info = identify_address(addr)
            kind = "center" if is_center else (
                "danger" if info["isFlagged"] else (
                    "exchange" if info["isKnownExchange"] else "normal"
                )
            )
            nodes_map[key] = {
                "id": addr,
                "shortLabel": f"{addr[:6]}...{addr[-4:]}" if len(addr) > 12 else addr,
                "kind": kind,
                "exchange": info["exchange"],
                "flaggedTag": info["flaggedTag"],
            }
        return nodes_map[key]["id"]

    add_node(address, is_center=True)

    for tx in transactions[:6]:
        src = add_node(tx["from"], is_center=(tx["from"].lower() == address.lower()))
        dst = add_node(tx["to"], is_center=(tx["to"].lower() == address.lower()))
        dst_info = identify_address(dst)
        src_info = identify_address(src)
        edges.append(
            {
                "from": src,
                "to": dst,
                "amount": tx["amount"],
                "txHash": tx["txHash"],
                "suspicious": dst_info["isFlagged"] or src_info["isFlagged"],
            }
        )

    # Position center node at (50, 50) and peers radially around it
    node_list = list(nodes_map.values())
    coords = [(22, 24), (78, 22), (18, 76), (80, 74), (50, 14), (50, 86)]
    peer_idx = 0
    for node in node_list:
        if node["kind"] == "center":
            node["x"], node["y"] = 50, 50
        else:
            x, y = coords[peer_idx % len(coords)]
            node["x"], node["y"] = x, y
            peer_idx += 1

    return {"nodes": node_list, "edges": edges}


def investigate_wallet(address: str, network: str) -> Dict[str, Any]:
    net = normalize_network(network)
    valid, msg = validate_wallet_address(address, net)
    if not valid:
        raise ValueError(msg)

    addr = address.strip()
    live_data = (
        _try_live_btc_wallet(addr)
        if net == "bitcoin"
        else _try_live_evm_wallet(addr, net)
    )
    dataset = live_data or _build_simulated_wallet_data(addr, net)
    txs = dataset["transactions"]

    # Identify connected exchanges without falsely labeling unknown wallets
    connected_exchanges: List[Dict[str, Any]] = []
    seen_ex = set()
    for tx in txs:
        for cp in (tx["from"], tx["to"]):
            info = identify_address(cp)
            if info["isKnownExchange"] and cp.lower() not in seen_ex:
                seen_ex.add(cp.lower())
                connected_exchanges.append(info)

    risk = calculate_transparent_risk(addr, txs, connected_exchanges)
    graph = build_money_flow_graph(addr, txs)

    return {
        "address": addr,
        "network": SUPPORTED_NETWORKS[net]["name"],
        "networkId": net,
        "symbol": SUPPORTED_NETWORKS[net]["symbol"],
        "balance": dataset["balance"],
        "dataSource": dataset["dataSource"],
        "provider": dataset["provider"],
        "addressAttribution": identify_address(addr),
        "connectedExchanges": connected_exchanges,
        "transactions": txs,
        "risk": risk,
        "graph": graph,
    }


def investigate_transaction(tx_hash: str, network: str) -> Dict[str, Any]:
    net = normalize_network(network)
    valid, msg = validate_tx_hash(tx_hash, net)
    if not valid:
        raise ValueError(msg)

    h = tx_hash.strip()
    net_cfg = SUPPORTED_NETWORKS[net]
    symbol = net_cfg["symbol"]

    # Simulated transaction record when live API is not configured
    if net == "bitcoin":
        sender = "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh"
        receiver = "bc1qm34lsc65zpw79lxes69zkqmk6ee3ewf0j77s3h"
        amount = "0.9200 BTC"
        fee = "0.00014 BTC"
        block = "873,412"
    else:
        sender = "0x742d35Cc6634C0532925a3b844Bc454e4438f44e"
        receiver = "0x3f5CE5FBFe3E9af3971dD833D26bA9b5C936f0bE"
        amount = f"3.4500 {symbol}"
        fee = f"0.0021 {symbol}"
        block = "21,349,812"

    connected = [identify_address(sender), identify_address(receiver)]

    return {
        "txHash": h,
        "network": net_cfg["name"],
        "networkId": net,
        "symbol": symbol,
        "sender": sender,
        "receiver": receiver,
        "amount": amount,
        "fee": fee,
        "blockNumber": block,
        "timestamp": "2026-12-07 15:04 UTC",
        "status": "Confirmed",
        "dataSource": "SIMULATED_DEMO",
        "provider": "CryptoTrace Simulated Forensics Dataset",
        "connectedWallets": connected,
    }


def _pdf_escape(text: str) -> str:
    cleaned = "".join(ch if 32 <= ord(ch) <= 126 else " " for ch in str(text))
    return cleaned.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")


def generate_forensic_pdf(report: Dict[str, Any]) -> bytes:
    """Generates a valid single-page PDF 1.4 forensic report without external libraries."""
    lines: List[str] = [
        "CRYPTOTRACE AI - BLOCKCHAIN FORENSIC REPORT",
        f"Generated: {datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M UTC')}",
        f"Data Source: {report.get('dataSource', 'SIMULATED_DEMO')}",
        "------------------------------------------------------------------------",
        f"Target Wallet / Subject : {report.get('address', report.get('subject', 'N/A'))}",
        f"Network                 : {report.get('network', 'N/A')}",
        f"Balance                 : {report.get('balance', 'N/A')}",
        f"Risk Score / Level      : {report.get('riskScore', 'N/A')} / 100 ({report.get('riskLevel', 'N/A')})",
        "------------------------------------------------------------------------",
        "RISK EXPLANATION & TRIGGERS:",
    ]

    for reason in report.get("reasons", [])[:6]:
        lines.append(
            f" - [{reason.get('points', 0)} pts] {reason.get('rule', '')}: {reason.get('detail', '')[:68]}"
        )

    lines.append("------------------------------------------------------------------------")
    lines.append("CONNECTED EXCHANGES:")
    exchanges = report.get("connectedExchanges", [])
    if exchanges:
        for ex in exchanges[:5]:
            lines.append(
                f" - {ex.get('exchange', 'Unknown')} ({ex.get('exchangeLabel', '')}) : {ex.get('address', '')}"
            )
    else:
        lines.append(" - None identified in curated exchange dataset.")

    lines.append("------------------------------------------------------------------------")
    lines.append("RECENT TRANSACTIONS:")
    for tx in report.get("transactions", [])[:6]:
        lines.append(
            f" - {tx.get('direction', '').upper()} {tx.get('amount', '')} | {tx.get('status', '')} | {tx.get('timestamp', '')}"
        )

    stream_ops = ["BT", "/F1 10 Tf", "40 760 Td", "14 TL"]
    for idx, line in enumerate(lines[:46]):
        escaped = _pdf_escape(line[:92])
        if idx == 0:
            stream_ops.append(f"({escaped}) Tj")
        else:
            stream_ops.append(f"T* ({escaped}) Tj")
    stream_ops.append("ET")
    stream_bytes = "\n".join(stream_ops).encode("latin-1", errors="replace")

    objects = [
        b"1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
        b"2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
        b"3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n",
        f"4 0 obj\n<< /Length {len(stream_bytes)} >>\nstream\n".encode("ascii")
        + stream_bytes
        + b"\nendstream\nendobj\n",
        b"5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>\nendobj\n",
    ]

    pdf = bytearray(b"%PDF-1.4\n")
    offsets: List[int] = [0]
    for obj in objects:
        offsets.append(len(pdf))
        pdf.extend(obj)

    xref_pos = len(pdf)
    pdf.extend(f"xref\n0 {len(objects) + 1}\n".encode("ascii"))
    pdf.extend(b"0000000000 65535 f \n")
    for off in offsets[1:]:
        pdf.extend(f"{off:010d} 00000 n \n".encode("ascii"))
    pdf.extend(
        f"trailer\n<< /Size {len(objects) + 1} /Root 1 0 R >>\nstartxref\n{xref_pos}\n%%EOF\n".encode(
            "ascii"
        )
    )
    return bytes(pdf)
