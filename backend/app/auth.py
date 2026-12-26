import secrets
from datetime import datetime, timedelta, timezone
from typing import Optional

import bcrypt
import jwt
from fastapi import APIRouter, Depends, Header, HTTPException, Query, status
from pydantic import BaseModel, EmailStr, Field

from app.config import ADMIN_SECRET, JWT_ALGORITHM, JWT_EXPIRE_HOURS, JWT_SECRET
from app.database import get_db, is_user_pro

router = APIRouter(prefix="/api", tags=["auth"])


class RegisterRequest(BaseModel):
    email: EmailStr
    name: str = Field(min_length=2, max_length=60)
    password: str = Field(min_length=6, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class RedeemKeyRequest(BaseModel):
    code: str = Field(min_length=4, max_length=64)


class GenerateKeysRequest(BaseModel):
    count: int = Field(default=1, ge=1, le=50)
    duration_days: int = Field(default=30, ge=1, le=3650)


def _hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def _verify_password(password: str, password_hash: str) -> bool:
    return bcrypt.checkpw(password.encode("utf-8"), password_hash.encode("utf-8"))


def _create_token(user_id: int, email: str) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": str(user_id),
        "email": email,
        "iat": now,
        "exp": now + timedelta(hours=JWT_EXPIRE_HOURS),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def _serialize_user(row) -> dict:
    pro_active = is_user_pro(row)
    return {
        "id": row["id"],
        "email": row["email"],
        "name": row["name"],
        "tier": "pro" if pro_active else "free",
        "is_pro": pro_active,
        "pro_expires_at": row["pro_expires_at"],
        "created_at": row["created_at"],
    }


def get_optional_user(
    authorization: Optional[str] = Header(default=None),
    token: Optional[str] = Query(default=None),
):
    """Extract and validate JWT from Authorization header or query ?token=."""
    raw_token = None
    if authorization and authorization.lower().startswith("bearer "):
        raw_token = authorization.split(" ", 1)[1].strip()
    elif token:
        raw_token = token.strip()

    if not raw_token:
        return None

    try:
        payload = jwt.decode(raw_token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id = int(payload["sub"])
    except (jwt.PyJWTError, KeyError, ValueError):
        return None

    with get_db() as conn:
        row = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
        return row


def require_user(user=Depends(get_optional_user)):
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Autentikasi diperlukan. Silakan login terlebih dahulu.",
        )
    return user


@router.post("/auth/register")
def register(body: RegisterRequest):
    email = body.email.lower().strip()
    now_iso = datetime.now(timezone.utc).isoformat()
    pw_hash = _hash_password(body.password)

    with get_db() as conn:
        existing = conn.execute("SELECT id FROM users WHERE email = ?", (email,)).fetchone()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Email sudah terdaftar.",
            )
        cur = conn.execute(
            """
            INSERT INTO users (email, name, password_hash, tier, created_at)
            VALUES (?, ?, ?, 'free', ?)
            """,
            (email, body.name.strip(), pw_hash, now_iso),
        )
        conn.commit()
        user_row = conn.execute("SELECT * FROM users WHERE id = ?", (cur.lastrowid,)).fetchone()

    token = _create_token(user_row["id"], user_row["email"])
    return {"access_token": token, "token_type": "bearer", "user": _serialize_user(user_row)}


@router.post("/auth/login")
def login(body: LoginRequest):
    email = body.email.lower().strip()
    with get_db() as conn:
        user_row = conn.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
        if not user_row or not _verify_password(body.password, user_row["password_hash"]):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Email atau password salah.",
            )

    token = _create_token(user_row["id"], user_row["email"])
    return {"access_token": token, "token_type": "bearer", "user": _serialize_user(user_row)}


@router.get("/auth/me")
def me(user=Depends(require_user)):
    return {"user": _serialize_user(user)}


@router.post("/subscription/redeem")
def redeem_license_key(body: RedeemKeyRequest, user=Depends(require_user)):
    code = body.code.strip().upper()
    now = datetime.now(timezone.utc)

    with get_db() as conn:
        key_row = conn.execute("SELECT * FROM license_keys WHERE code = ?", (code,)).fetchone()
        if not key_row:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="License key tidak ditemukan.")
        if key_row["is_used"]:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="License key sudah digunakan.")

        duration = int(key_row["duration_days"])
        base_time = now
        if is_user_pro(user) and user["pro_expires_at"]:
            try:
                current_exp = datetime.fromisoformat(user["pro_expires_at"])
                if current_exp.tzinfo is None:
                    current_exp = current_exp.replace(tzinfo=timezone.utc)
                if current_exp > now:
                    base_time = current_exp
            except ValueError:
                pass

        new_exp = (base_time + timedelta(days=duration)).isoformat()

        conn.execute(
            """
            UPDATE license_keys
            SET is_used = 1, used_by_user_id = ?, used_at = ?
            WHERE id = ?
            """,
            (user["id"], now.isoformat(), key_row["id"]),
        )
        conn.execute(
            "UPDATE users SET tier = 'pro', pro_expires_at = ? WHERE id = ?",
            (new_exp, user["id"]),
        )
        conn.commit()
        updated_user = conn.execute("SELECT * FROM users WHERE id = ?", (user["id"],)).fetchone()

    return {
        "message": f"Selamat! Akun kamu sekarang Pro selama {duration} hari.",
        "user": _serialize_user(updated_user),
    }


@router.post("/admin/keys")
def generate_license_keys(
    body: GenerateKeysRequest,
    x_admin_secret: Optional[str] = Header(default=None),
):
    if not x_admin_secret or x_admin_secret != ADMIN_SECRET:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin secret tidak valid.")

    now_iso = datetime.now(timezone.utc).isoformat()
    created_codes = []
    with get_db() as conn:
        for _ in range(body.count):
            part1 = secrets.token_hex(2).upper()
            part2 = secrets.token_hex(2).upper()
            part3 = secrets.token_hex(2).upper()
            code = f"RIZPRO-{part1}-{part2}-{part3}"
            conn.execute(
                """
                INSERT INTO license_keys (code, duration_days, is_used, created_at)
                VALUES (?, ?, 0, ?)
                """,
                (code, body.duration_days, now_iso),
            )
            created_codes.append(code)
        conn.commit()

    return {"codes": created_codes, "duration_days": body.duration_days}
