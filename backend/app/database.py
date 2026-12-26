import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional

from app.config import DB_PATH


def init_db() -> None:
    """Create SQLite tables if they do not exist."""
    db_file = Path(DB_PATH)
    db_file.parent.mkdir(parents=True, exist_ok=True)
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute("PRAGMA journal_mode=WAL;")
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT UNIQUE NOT NULL,
                name TEXT NOT NULL,
                password_hash TEXT NOT NULL,
                tier TEXT NOT NULL DEFAULT 'free',
                pro_expires_at TEXT,
                created_at TEXT NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS license_keys (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                code TEXT UNIQUE NOT NULL,
                duration_days INTEGER NOT NULL DEFAULT 30,
                is_used INTEGER NOT NULL DEFAULT 0,
                used_by_user_id INTEGER,
                used_at TEXT,
                created_at TEXT NOT NULL,
                FOREIGN KEY (used_by_user_id) REFERENCES users(id)
            )
            """
        )
        conn.commit()


@contextmanager
def get_db():
    """Yield a SQLite connection with Row factory."""
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
    finally:
        conn.close()


def is_user_pro(user_row: Optional[sqlite3.Row]) -> bool:
    """Return True if the user has an active Pro subscription."""
    if not user_row or user_row["tier"] != "pro":
        return False
    expires_at = user_row["pro_expires_at"]
    if not expires_at:
        return True
    try:
        exp_dt = datetime.fromisoformat(expires_at)
        if exp_dt.tzinfo is None:
            exp_dt = exp_dt.replace(tzinfo=timezone.utc)
        return exp_dt > datetime.now(timezone.utc)
    except ValueError:
        return False
