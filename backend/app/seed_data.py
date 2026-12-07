"""
DEMO SEED DATA:
All cryptocurrency addresses, transaction hashes, exchange match records,
and victim profiles in this file are simulated dummy data for academic,
testing, and forensic investigation workflow demonstrations.
No real blockchain transactions or private KYC records are accessed.
"""

INITIAL_CASES = [
    {
        "id": "CASE-2026-8901",
        "title": "USDT Liquidity Pool Drain via Phishing Contract",
        "category": "Phishing & Approval Exploit",
        "severity": "CRITICAL",
        "status": "ESCALATED",
        "assignedOfficer": "Inspector K. Vance (Cyber Crimes Unit)",
        "reportedDate": "2026-10-02 08:30 UTC",
        "victim": {
            "name": "Arthur Pendelton",
            "email": "a.pendelton@fintechcorp.io",
            "country": "United Kingdom",
            "lossFiat": "$142,500.00 USD",
            "lossUsd": 142500.0,
            "cryptoLoss": "142,500 USDT (TRC-20)",
            "description": (
                "Victim connected Ledger to a malicious Web3 phishing clone disguised as a "
                "liquidity staking portal. An unlimited ERC-20 approval permit was signed, "
                "immediately draining 142.5k USDT into an intermediary mixer cluster."
            ),
        },
        "wallets": [
            {
                "address": "TLa2f6VPqDgRE67v1736s7bJssRe5hsZ12",
                "chain": "TRON (TRC-20)",
                "riskScore": 96,
                "riskLevel": "CRITICAL",
                "balance": "88,210 USDT",
                "tags": ["High Velocity Drainer", "Fake DApp Spender", "Sanctioned Cluster"],
                "exchangeMatches": [
                    {
                        "exchange": "Binance",
                        "matchType": "Direct Deposit Wallet (UID: #88294101)",
                        "kycStatus": "Tier-2 ID Verified",
                        "jurisdiction": "International",
                        "freezeStatus": "Freeze Requested",
                        "freezeRef": "BIN-FRZ-8901-A",
                        "matchedAt": "2026-10-02 11:15 UTC",
                    }
                ],
            },
            {
                "address": "0x742d35Cc6634C0532925a3b844Bc454e4438f44e",
                "chain": "Ethereum (ERC-20)",
                "riskScore": 84,
                "riskLevel": "HIGH",
                "balance": "21.4 ETH (~$53,500)",
                "tags": ["Tornado Cash Interactor", "Relayer Beneficiary"],
                "exchangeMatches": [
                    {
                        "exchange": "OKX",
                        "matchType": "Sub-account Deposit Address",
                        "kycStatus": "Tier-1 Basic",
                        "jurisdiction": "Bahamas",
                        "freezeStatus": "Pending Legal Warrant",
                        "freezeRef": "OKX-SUB-2026-09",
                        "matchedAt": "2026-10-02 13:40 UTC",
                    }
                ],
            },
        ],
        "evidence": [
            {
                "id": "EVID-8901-01",
                "type": "BLOCKCHAIN_TX",
                "title": "Malicious Token Approval & Drain Transaction",
                "details": "TXID: 0x93b74820abf410928cd9481aa2049e6d9b40129a8f33d014bc9102830f001419",
                "explorerUrl": "https://tronscan.org/#/transaction/demo-tx-8901-01",
                "submittedDate": "2026-10-02 08:45 UTC",
                "status": "APPROVED",
                "reviewerNote": (
                    "Confirmed unlimited permit signature targeting unverified contract. "
                    "On-chain trace matches victim statement."
                ),
                "reviewedBy": "Inspector K. Vance",
                "reviewedAt": "2026-10-02 10:00 UTC",
            },
            {
                "id": "EVID-8901-02",
                "type": "VICTIM_STATEMENT",
                "title": "Phishing Site URL & Browser History Log",
                "details": (
                    "URL visited: hxxps://stake-binance-earn-v3[.]vip (Spoofed branding, domain "
                    "registered 48h prior)."
                ),
                "explorerUrl": None,
                "submittedDate": "2026-10-02 09:10 UTC",
                "status": "APPROVED",
                "reviewerNote": "Domain metadata and WHOIS mirror known Lazarus affiliated phishing infrastructure.",
                "reviewedBy": "Inspector K. Vance",
                "reviewedAt": "2026-10-02 10:15 UTC",
            },
            {
                "id": "EVID-8901-03",
                "type": "TELEGRAM_LOG",
                "title": "Support Impersonator Direct Message Transcript",
                "details": "Impersonator @Binance_VIP_Agent requested wallet sync to bypass synthetic congestion error.",
                "explorerUrl": None,
                "submittedDate": "2026-10-02 09:30 UTC",
                "status": "PENDING",
                "reviewerNote": "",
                "reviewedBy": None,
                "reviewedAt": None,
            },
        ],
        "timeline": [
            {"timestamp": "2026-10-02 08:30 UTC", "actor": "Citizen Intake Desk", "event": "Incident report filed by victim."},
            {"timestamp": "2026-10-02 09:05 UTC", "actor": "Automated Chain Oracle", "event": "Smart contract flagged as known drainer template #A-42."},
            {"timestamp": "2026-10-02 10:00 UTC", "actor": "Inspector K. Vance", "event": "Evidence #EVID-8901-01 approved. Priority elevated to CRITICAL."},
            {"timestamp": "2026-10-02 11:20 UTC", "actor": "Inspector K. Vance", "event": "Emergency Exchange Freeze Request transmitted to Binance Compliance."},
        ],
    },
    {
        "id": "CASE-2026-8902",
        "title": "Healthcare Provider Ransomware Laundering Cluster",
        "category": "Ransomware & Extortion",
        "severity": "CRITICAL",
        "status": "UNDER_REVIEW",
        "assignedOfficer": "Agent M. Chen (Financial Intelligence)",
        "reportedDate": "2026-10-04 14:10 UTC",
        "victim": {
            "name": "Metro General Hospital IT Dept",
            "email": "security@metrogeneral-health.org",
            "country": "United States",
            "lossFiat": "$350,000.00 USD",
            "lossUsd": 350000.0,
            "cryptoLoss": "4.23 BTC",
            "description": (
                "BlackByte ransomware variant encrypted core hospital radiology records. "
                "Ransom payment of 4.23 BTC was disbursed under extortion pressure to threat "
                "actor Bitcoin address."
            ),
        },
        "wallets": [
            {
                "address": "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh",
                "chain": "Bitcoin (Native SegWit)",
                "riskScore": 98,
                "riskLevel": "CRITICAL",
                "balance": "4.23 BTC (~$350,000)",
                "tags": ["BlackByte Affiliate", "Ransom Demander", "Peel Chain Origin"],
                "exchangeMatches": [
                    {
                        "exchange": "Kraken",
                        "matchType": "OTC Desk Settlement Wallet",
                        "kycStatus": "Under Manual Review",
                        "jurisdiction": "United States",
                        "freezeStatus": "Pending Legal Warrant",
                        "freezeRef": "KRAK-WARR-2026-104",
                        "matchedAt": "2026-10-04 16:30 UTC",
                    }
                ],
            }
        ],
        "evidence": [
            {
                "id": "EVID-8902-01",
                "type": "POLICE_REPORT",
                "title": "FBI IC3 Official Incident Intake Filing",
                "details": "IC3 Case Number: IC3-2026-088194-CC. Categorized under Critical Infrastructure Extortion.",
                "explorerUrl": None,
                "submittedDate": "2026-10-04 14:30 UTC",
                "status": "APPROVED",
                "reviewerNote": "Official federal case number verified via IC3 liaison database.",
                "reviewedBy": "Agent M. Chen",
                "reviewedAt": "2026-10-04 15:00 UTC",
            },
            {
                "id": "EVID-8902-02",
                "type": "RANSOM_NOTE",
                "title": "Ransom Demands HTML Decryption Instructions",
                "details": "Decryption portal .onion URL and onion proof key found in system root C:\\BlackByte_ReadMe.txt.",
                "explorerUrl": None,
                "submittedDate": "2026-10-04 15:15 UTC",
                "status": "PENDING",
                "reviewerNote": "",
                "reviewedBy": None,
                "reviewedAt": None,
            },
        ],
        "timeline": [
            {"timestamp": "2026-10-04 14:10 UTC", "actor": "Incident Response Team", "event": "Case entered into system with CRITICAL tag."},
            {"timestamp": "2026-10-04 15:00 UTC", "actor": "Agent M. Chen", "event": "Evidence #EVID-8902-01 verified with Federal IC3 unit."},
        ],
    },
    {
        "id": "CASE-2026-8903",
        "title": "SIM Swap & Multi-Factor Hijacking of Executive Wallet",
        "category": "Account Takeover / SIM Swap",
        "severity": "HIGH",
        "status": "IN_PROGRESS",
        "assignedOfficer": "Officer S. Adebayo (Mobile Security)",
        "reportedDate": "2026-10-05 18:20 UTC",
        "victim": {
            "name": "Elena Rostova",
            "email": "elena.rostova@capitalventures.de",
            "country": "Germany",
            "lossFiat": "$78,900.00 USD",
            "lossUsd": 78900.0,
            "cryptoLoss": "31.5 ETH",
            "description": (
                "Victim lost cell carrier service after unauthorized eSIM port. Attacker reset "
                "email password, accessed hosted cloud backups containing seed phrase, and transferred 31.5 ETH."
            ),
        },
        "wallets": [
            {
                "address": "0x89205A3A3b2A69De6Dbf7f01ED13B2108B2c43e7",
                "chain": "Ethereum (ERC-20)",
                "riskScore": 78,
                "riskLevel": "HIGH",
                "balance": "12.8 ETH",
                "tags": ["Rapid Hop Address", "DEX Swapper"],
                "exchangeMatches": [
                    {
                        "exchange": "Binance",
                        "matchType": "Direct Deposit Memo",
                        "kycStatus": "Verified Tier-1",
                        "jurisdiction": "European Union",
                        "freezeStatus": "Not Requested",
                        "freezeRef": None,
                        "matchedAt": "2026-10-05 20:05 UTC",
                    }
                ],
            }
        ],
        "evidence": [
            {
                "id": "EVID-8903-01",
                "type": "TELECOM_AFFIDAVIT",
                "title": "Telefónica SIM Swap Fraud Confirmation Letter",
                "details": "Official carrier security ticket confirms unauthorized eSIM reissue at retail branch store #891.",
                "explorerUrl": None,
                "submittedDate": "2026-10-05 19:00 UTC",
                "status": "APPROVED",
                "reviewerNote": "Valid carrier fraud confirmation letter signed by telecom fraud supervisor.",
                "reviewedBy": "Officer S. Adebayo",
                "reviewedAt": "2026-10-05 21:00 UTC",
            }
        ],
        "timeline": [
            {"timestamp": "2026-10-05 18:20 UTC", "actor": "Intake Portal", "event": "Report created by victim legal representative."},
            {"timestamp": "2026-10-05 21:00 UTC", "actor": "Officer S. Adebayo", "event": "Assigned to case. Carrier affidavit reviewed and approved."},
        ],
    },
    {
        "id": "CASE-2026-8904",
        "title": "Solana Meme Token Liquidity Pool Rugpull ($NEOPEPE)",
        "category": "DeFi Fraud & Rugpull",
        "severity": "MEDIUM",
        "status": "UNDER_REVIEW",
        "assignedOfficer": "Inspector K. Vance (Cyber Crimes Unit)",
        "reportedDate": "2026-10-06 10:45 UTC",
        "victim": {
            "name": "Marcus Brody (Representing 42 Investors)",
            "email": "m.brody@sol-dao.net",
            "country": "Canada",
            "lossFiat": "$62,300.00 USD",
            "lossUsd": 62300.0,
            "cryptoLoss": "420.5 SOL",
            "description": (
                "Deployer of token $NEOPEPE minted 10B hidden supply via unverified mint function, "
                "dumped entire liquidity on Raydium AMM, and transferred SOL proceeds to offshore CEX deposit."
            ),
        },
        "wallets": [
            {
                "address": "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU",
                "chain": "Solana (SPL)",
                "riskScore": 71,
                "riskLevel": "MEDIUM",
                "balance": "385.2 SOL",
                "tags": ["Token Mint Authority", "Raydium LP Drainer"],
                "exchangeMatches": [
                    {
                        "exchange": "Bybit",
                        "matchType": "Internal Hot-Wallet Transfer",
                        "kycStatus": "Unverified Tier-0",
                        "jurisdiction": "Dubai",
                        "freezeStatus": "Not Requested",
                        "freezeRef": None,
                        "matchedAt": "2026-10-06 12:00 UTC",
                    }
                ],
            }
        ],
        "evidence": [
            {
                "id": "EVID-8904-01",
                "type": "SMART_CONTRACT_DECOMPILE",
                "title": "Solana Program Bytecode Audit & Mint Vulnerability",
                "details": "Bytecode shows hardcoded backdoor instruction allowing unauthorized minting after LP launch.",
                "explorerUrl": "https://solscan.io/tx/demo-rugpull-8904",
                "submittedDate": "2026-10-06 11:00 UTC",
                "status": "PENDING",
                "reviewerNote": "",
                "reviewedBy": None,
                "reviewedAt": None,
            }
        ],
        "timeline": [
            {"timestamp": "2026-10-06 10:45 UTC", "actor": "Community Lead", "event": "Group class-action report filed."}
        ],
    },
    {
        "id": "CASE-2026-8905",
        "title": "Pig-Butchering Romance Scam with Fictitious Staking Yields",
        "category": "Investment Fraud / Romance Scam",
        "severity": "CRITICAL",
        "status": "FREEZE_REQUESTED",
        "assignedOfficer": "Agent M. Chen (Financial Intelligence)",
        "reportedDate": "2026-10-07 07:15 UTC",
        "victim": {
            "name": "Grace H. Holloway",
            "email": "grace.holloway@homemail.com",
            "country": "Australia",
            "lossFiat": "$210,000.00 USD",
            "lossUsd": 210000.0,
            "cryptoLoss": "210,000 USDT",
            "description": (
                "Victim was groomed over WhatsApp by subject posing as Singaporean fund analyst. "
                "Induced to transfer life savings in USDT installments into a fabricated trading platform 'GoldMaxTrade'."
            ),
        },
        "wallets": [
            {
                "address": "0x1111111254fb6c44bac0bed2854e76f90643097d",
                "chain": "Ethereum (ERC-20)",
                "riskScore": 99,
                "riskLevel": "CRITICAL",
                "balance": "210,000 USDT",
                "tags": ["Organized Crime Syndicate", "High Volume Aggregator"],
                "exchangeMatches": [
                    {
                        "exchange": "Binance",
                        "matchType": "VIP Sub-account Account #492019",
                        "kycStatus": "Full KYC Corporate",
                        "jurisdiction": "Global",
                        "freezeStatus": "Freeze Requested",
                        "freezeRef": "BIN-FRZ-8905-EMERGENCY",
                        "matchedAt": "2026-10-07 09:30 UTC",
                    }
                ],
            }
        ],
        "evidence": [
            {
                "id": "EVID-8905-01",
                "type": "BANK_WIRE",
                "title": "Fiat to Crypto Exchange Purchase Receipts",
                "details": "Four consecutive AUD to USDT purchases via regulated on-ramp totaling 210,000 AUD.",
                "explorerUrl": None,
                "submittedDate": "2026-10-07 07:45 UTC",
                "status": "APPROVED",
                "reviewerNote": "Clear paper trail from victim savings account to initial on-ramp wallet.",
                "reviewedBy": "Agent M. Chen",
                "reviewedAt": "2026-10-07 08:30 UTC",
            },
            {
                "id": "EVID-8905-02",
                "type": "WHATSAPP_EXPORT",
                "title": "8-Week Chat Log & Social Engineering Tactics",
                "details": "Complete exported WhatsApp conversation showing psychological manipulation and deceit.",
                "explorerUrl": None,
                "submittedDate": "2026-10-07 08:00 UTC",
                "status": "APPROVED",
                "reviewerNote": "Indicators match Southeast Asian syndicate playbook profile #SEA-PIG-04.",
                "reviewedBy": "Agent M. Chen",
                "reviewedAt": "2026-10-07 08:45 UTC",
            },
        ],
        "timeline": [
            {"timestamp": "2026-10-07 07:15 UTC", "actor": "Australian Federal Liaison", "event": "Case expedited due to active laundering velocity."},
            {"timestamp": "2026-10-07 08:45 UTC", "actor": "Agent M. Chen", "event": "Evidence validated. Case escalated to FREEZE_REQUESTED."},
            {"timestamp": "2026-10-07 09:35 UTC", "actor": "Agent M. Chen", "event": "Emergency Interpol Purple Notice draft sent to Binance LE portal."},
        ],
    },
    {
        "id": "CASE-2026-8906",
        "title": "Compromised Telegram Bot Trading API Keys",
        "category": "Credential Theft / API Drain",
        "severity": "LOW",
        "status": "RESOLVED",
        "assignedOfficer": "Officer S. Adebayo (Mobile Security)",
        "reportedDate": "2026-09-28 12:00 UTC",
        "victim": {
            "name": "Tariq Mansour",
            "email": "t.mansour@algo-quant.ae",
            "country": "United Arab Emirates",
            "lossFiat": "$14,200.00 USD",
            "lossUsd": 14200.0,
            "cryptoLoss": "5.6 ETH",
            "description": (
                "Victim shared server environment file containing plaintext API keys for an automated "
                "Telegram trading bot. Attacker executed market sell orders on low liquidity pairs."
            ),
        },
        "wallets": [
            {
                "address": "0x3f5CE5FBFe3E9af3971dD833D26bA9b5C936f0bE",
                "chain": "Ethereum (ERC-20)",
                "riskScore": 42,
                "riskLevel": "LOW",
                "balance": "0.1 ETH",
                "tags": ["Arbitrage Bot Address", "Historical Activity"],
                "exchangeMatches": [
                    {
                        "exchange": "Binance",
                        "matchType": "Spot API Key Owner",
                        "kycStatus": "Verified Tier-2",
                        "jurisdiction": "Middle East",
                        "freezeStatus": "Resolved / Keys Revoked",
                        "freezeRef": "BIN-API-REVOKE-8906",
                        "matchedAt": "2026-09-28 14:00 UTC",
                    }
                ],
            }
        ],
        "evidence": [
            {
                "id": "EVID-8906-01",
                "type": "API_AUDIT_LOG",
                "title": "Exchange API Call History Showing IP Discrepancy",
                "details": "API executed 14 orders originating from unknown VPN IP address in Seychelles.",
                "explorerUrl": None,
                "submittedDate": "2026-09-28 12:30 UTC",
                "status": "APPROVED",
                "reviewerNote": "API keys revoked. Offender IP logged. Assets in sub-account successfully restrained.",
                "reviewedBy": "Officer S. Adebayo",
                "reviewedAt": "2026-09-28 15:00 UTC",
            }
        ],
        "timeline": [
            {"timestamp": "2026-09-28 12:00 UTC", "actor": "Direct API Security Alert", "event": "System alert created ticket."},
            {"timestamp": "2026-09-28 15:00 UTC", "actor": "Officer S. Adebayo", "event": "Keys neutralized and case closed as RESOLVED."},
        ],
    },
]

INITIAL_AUDIT_LOGS = [
    {
        "id": "LOG-1001",
        "timestamp": "2026-10-07 09:35 UTC",
        "caseId": "CASE-2026-8905",
        "actor": "Agent M. Chen",
        "action": "EXCHANGE_FREEZE_REQUEST",
        "badgeType": "warning",
        "summary": "Emergency freeze order issued to Binance Legal Department for 210,000 USDT deposit wallet.",
        "details": "Reference #BIN-FRZ-8905-EMERGENCY dispatched via secure LE compliance API hook.",
        "verificationHash": "0x8fa1...d402",
    },
    {
        "id": "LOG-1002",
        "timestamp": "2026-10-07 08:45 UTC",
        "caseId": "CASE-2026-8905",
        "actor": "Agent M. Chen",
        "action": "STATUS_UPDATE",
        "badgeType": "danger",
        "summary": "Case status changed from UNDER_REVIEW to FREEZE_REQUESTED.",
        "details": "Justification: High laundering velocity detected; on-chain funds moving through automated splitting scripts.",
        "verificationHash": "0x7bc2...e911",
    },
    {
        "id": "LOG-1003",
        "timestamp": "2026-10-07 08:45 UTC",
        "caseId": "CASE-2026-8905",
        "actor": "Agent M. Chen",
        "action": "EVIDENCE_VERDICT",
        "badgeType": "success",
        "summary": "Evidence #EVID-8905-02 (WhatsApp Chat Export) marked APPROVED.",
        "details": "Matches Syndicate playbook profile #SEA-PIG-04.",
        "verificationHash": "0x6ea9...a108",
    },
    {
        "id": "LOG-1004",
        "timestamp": "2026-10-05 21:00 UTC",
        "caseId": "CASE-2026-8903",
        "actor": "Officer S. Adebayo",
        "action": "STATUS_UPDATE",
        "badgeType": "info",
        "summary": "Case status changed from UNDER_REVIEW to IN_PROGRESS.",
        "details": "Carrier SIM swap confirmation verified; contacting telco fraud security team.",
        "verificationHash": "0x51c4...ff92",
    },
    {
        "id": "LOG-1005",
        "timestamp": "2026-10-04 15:00 UTC",
        "caseId": "CASE-2026-8902",
        "actor": "Agent M. Chen",
        "action": "EVIDENCE_VERDICT",
        "badgeType": "success",
        "summary": "Evidence #EVID-8902-01 marked APPROVED.",
        "details": "Federal IC3 incident report confirmed with liaison desk.",
        "verificationHash": "0x44ab...3021",
    },
    {
        "id": "LOG-1006",
        "timestamp": "2026-10-02 11:20 UTC",
        "caseId": "CASE-2026-8901",
        "actor": "Inspector K. Vance",
        "action": "EXCHANGE_FREEZE_REQUEST",
        "badgeType": "warning",
        "summary": "Exchange freeze order transmitted to Binance for UID #88294101.",
        "details": "Targeting 88,210 USDT balance on TRON TRC-20 chain.",
        "verificationHash": "0x3891...c99a",
    },
    {
        "id": "LOG-1007",
        "timestamp": "2026-10-02 10:00 UTC",
        "caseId": "CASE-2026-8901",
        "actor": "Inspector K. Vance",
        "action": "STATUS_UPDATE",
        "badgeType": "danger",
        "summary": "Case status escalated to ESCALATED with CRITICAL priority.",
        "details": "Confirmed smart contract drainer draining multiple victims simultaneously.",
        "verificationHash": "0x2034...719e",
    },
]
