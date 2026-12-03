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
        g.current_user = auth_service.get_current_user(token)
        return fn(*args, **kwargs)

    return wrapper