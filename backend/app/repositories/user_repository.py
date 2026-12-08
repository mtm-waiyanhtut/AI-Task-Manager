from __future__ import annotations

from datetime import datetime

from ..extensions import db
from ..models import User


def is_admin_user(user: User | None) -> bool:
    if user is None:
        return False
    role = (getattr(user, "role", None) or "").strip().lower()
    return role == "admin" or bool(getattr(user, "is_admin", False))


def serialize_user(user: User, **extra) -> dict:
    payload = {
        "id": user.id,
        "email": user.email,
        "username": user.username,
        "full_name": user.full_name,
        "role": user.role,
        "is_active": bool(user.is_active),
        "timezone": getattr(user, "timezone", "UTC"),
        "last_login_at": user.last_login_at.isoformat() if user.last_login_at else None,
    }
    payload.update(extra)
    return payload


class UserRepository:
    @staticmethod
    def get_by_id(user_id: int) -> User | None:
        return db.session.get(User, user_id)

    @staticmethod
    def get_by_email(email: str) -> User | None:
        return db.session.query(User).filter(User.email == email.lower().strip()).first()

    @staticmethod
    def get_by_username(username: str) -> User | None:
        return db.session.query(User).filter(User.username == username.strip()).first()

    @staticmethod
    def get_by_reset_token_hash(token_hash: str) -> User | None:
        return db.session.query(User).filter(User.reset_token_hash == token_hash).first()

    @staticmethod
    def create(
        email: str,
        full_name: str,
        password_hash: str,
        username: str | None = None,
        timezone: str = "UTC",
    ) -> User:
        user = User(
            email=email.lower().strip(),
            full_name=full_name.strip(),
            username=username.strip() if username else None,
            password_hash=password_hash,
            timezone=timezone or "UTC",
        )
        db.session.add(user)
        db.session.commit()
        return user

    @staticmethod
    def update_last_login(user: User, logged_in_at: datetime) -> User:
        user.last_login_at = logged_in_at
        db.session.commit()
        return user

    @staticmethod
    def set_reset_token(user: User, token_hash: str | None, expires_at: datetime | None) -> User:
        user.reset_token_hash = token_hash
        user.reset_token_expires_at = expires_at
        db.session.commit()
        return user

    @staticmethod
    def update_password(user: User, password_hash: str) -> User:
        user.password_hash = password_hash
        user.reset_token_hash = None
        user.reset_token_expires_at = None
        db.session.commit()
        return user

    @staticmethod
    def set_active(user: User, is_active: bool) -> User:
        user.is_active = is_active
        db.session.commit()
        return user