from __future__ import annotations

from datetime import timedelta, timezone
import jwt

from ..core.db import commit_session
from ..core.exceptions import AppError
from ..core.mailer import send_password_reset_email
from ..core.security import (
    create_access_token,
    decode_access_token,
    generate_reset_token,
    hash_password,
    hash_reset_token,
    utcnow,
    verify_password,
)
from ..extensions import db
from ..repositories.user_repository import UserRepository, serialize_user

RESET_EMAIL_RESPONSE = {
    "message": "If an account with that email exists, a reset link has been sent."
}
RESET_TOKEN_TTL_MINUTES = 30


class AuthService:
    def __init__(self, user_repo: UserRepository | None = None) -> None:
        self.user_repo = user_repo or UserRepository()

    def register(
        self,
        email: str,
        full_name: str,
        password: str,
        username: str | None = None,
        timezone: str = "UTC",
    ) -> dict:
        normalized_email = email.lower().strip()
        if self.user_repo.get_by_email(normalized_email):
            raise AppError("Email is already registered", status_code=409)

        if username and self.user_repo.get_by_username(username):
            raise AppError("Username is already taken", status_code=409)

        try:
            user = self.user_repo.create(
                email=normalized_email,
                full_name=full_name,
                password_hash=hash_password(password),
                username=username,
                timezone=timezone,
            )
            commit_session()
        except Exception:
            db.session.rollback()
            raise

        token = create_access_token(user.id, user.role)
        return {"access_token": token, "user": serialize_user(user)}

    def login(self, email: str, password: str) -> dict:
        user = self.user_repo.get_by_email(email)
        if not user or not verify_password(password, user.password_hash):
            raise AppError("Invalid email or password", status_code=401)

        if not user.is_active:
            raise AppError("Account is deactivated", status_code=403)

        try:
            self.user_repo.update_last_login(user, utcnow())
            commit_session()
        except Exception:
            db.session.rollback()
            raise

        token = create_access_token(user.id, user.role)
        return {"access_token": token, "user": serialize_user(user)}

    def deactivate_self(self, user) -> dict:
        if not user:
            raise AppError("User not found", status_code=404)

        if not user.is_active:
            return {
                "message": "Account is already deactivated",
                "user": serialize_user(user),
            }

        try:
            self.user_repo.set_active(user, False)
            commit_session()
        except Exception:
            db.session.rollback()
            raise

        return {
            "message": "Your account has been deactivated",
            "user": serialize_user(user),
        }

    def forgot_password(self, email: str) -> dict:
        user = self.user_repo.get_by_email(email)
        if user and user.is_active:
            raw_token, token_hash = generate_reset_token()
            expires_at = utcnow() + timedelta(minutes=RESET_TOKEN_TTL_MINUTES)
            try:
                self.user_repo.set_reset_token(user, token_hash, expires_at)
                commit_session()
            except Exception:
                db.session.rollback()
                raise
            send_password_reset_email(to_email=user.email, raw_token=raw_token)

        return dict(RESET_EMAIL_RESPONSE)

    def reset_password(self, token: str, new_password: str) -> dict:
        token_hash = hash_reset_token(token)
        user = self.user_repo.get_by_reset_token_hash(token_hash)

        if not user or not user.is_active or not user.reset_token_expires_at:
            raise AppError("Invalid or expired reset token", status_code=400)

        expires_at = user.reset_token_expires_at
        if expires_at.tzinfo is None:
            expires_at = expires_at.replace(tzinfo=timezone.utc)

        if expires_at <= utcnow():
            try:
                self.user_repo.set_reset_token(user, None, None)
                commit_session()
            except Exception:
                db.session.rollback()
                raise
            raise AppError("Reset token has expired", status_code=400)

        try:
            self.user_repo.update_password(user, hash_password(new_password))
            commit_session()
        except Exception:
            db.session.rollback()
            raise

        return {"message": "Password has been reset successfully"}

    def get_current_user(self, token: str):
        try:
            payload = decode_access_token(token)
        except jwt.ExpiredSignatureError:
            raise AppError("Token has expired", status_code=401)
        except jwt.InvalidTokenError:
            raise AppError("Invalid authentication token", status_code=401)

        user_id = payload.get("sub")
        user = self.user_repo.get_by_id(int(user_id)) if user_id else None
        if not user or not user.is_active:
            raise AppError("User not found or inactive", status_code=401)
        return user