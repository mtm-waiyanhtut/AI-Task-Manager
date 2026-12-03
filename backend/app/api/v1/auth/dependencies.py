from functools import wraps
from flask import g, jsonify, request

from ....core.exceptions import AppError
from ....services.auth_service import AuthService

auth_service = AuthService()


def login_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        auth_header = request.headers.get("Authorization", "")
        if not auth_header.startswith("Bearer "):
            return jsonify({"error": "Unauthorized", "message": "Missing or invalid Authorization header"}), 401

        token = auth_header.removeprefix("Bearer ").strip()
        try:
            g.current_user = auth_service.get_current_user(token)
        except AppError as exc:
            return jsonify({"error": exc.error, "message": exc.message}), exc.status_code

        return fn(*args, **kwargs)

    return wrapper