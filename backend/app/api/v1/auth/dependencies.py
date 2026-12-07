from __future__ import annotations

from functools import wraps

from flask import g, request

from ....core.exceptions import AppError
from ....services.auth_service import AuthService

auth_service = AuthService()


def login_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        auth_header = request.headers.get("Authorization", "")
        if not auth_header.startswith("Bearer "):
            raise AppError(
                "Missing or invalid Authorization header",
                status_code=401,
                error="Unauthorized",
            )

        token = auth_header.removeprefix("Bearer ").strip()
        user = auth_service.get_current_user(token)
        if user is None or not getattr(user, "is_active", True):
            raise AppError(
                "User account is inactive",
                status_code=401,
                error="Unauthorized",
            )

        g.current_user = user
        return fn(*args, **kwargs)

    return wrapper


def _is_admin_user(user) -> bool:
    if user is None or not getattr(user, "is_active", True):
        return False
    role = getattr(user, "role", None)
    return isinstance(role, str) and role.strip().lower() == "admin"


def admin_required(fn):
    @wraps(fn)
    @login_required
    def wrapper(*args, **kwargs):
        user = getattr(g, "current_user", None)
        if not _is_admin_user(user):
            raise AppError(
                "Admin privileges are required",
                status_code=403,
                error="Forbidden",
            )
        return fn(*args, **kwargs)

    return wrapper