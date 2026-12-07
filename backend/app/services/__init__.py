"""
Backend Services package for CryptoTrace AI Module 6.
"""

from datetime import datetime, timezone
import secrets


def get_utc_now() -> str:
    """Returns current UTC timestamp in 'YYYY-MM-DD HH:MM UTC' format."""
    return datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")


def generate_verification_hash() -> str:
    """Generates a demo cryptographic-style verification digest for audit logging."""
    token = secrets.token_hex(8)
    return f"0x{token[:4]}...{token[-4:]}"
