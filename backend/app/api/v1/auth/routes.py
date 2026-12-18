from flask import Blueprint, g, jsonify, request

from ....core.exceptions import AppError
from ....repositories.user_repository import serialize_user
from ....services.auth_service import AuthService
from .dependencies import login_required
from app.extensions import limiter

auth_bp = Blueprint("auth", __name__, url_prefix="/auth")
auth_service = AuthService()


def _require_json_fields(*required_fields: str) -> dict:
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        raise AppError(
            "Request body must be a JSON object",
            status_code=400,
            error="Validation Error",
        )

    missing = [field for field in required_fields if not data.get(field)]
    if missing:
        joined = (
            missing[0]
            if len(missing) == 1
            else f"{', '.join(missing[:-1])}, and {missing[-1]}"
        )
        verb = "is" if len(missing) == 1 else "are"
        raise AppError(
            f"{joined} {verb} required",
            status_code=400,
            error="Validation Error",
        )

    return data


@auth_bp.post("/register")
@limiter.limit("5 per minute;20 per hour")
def register():
    data = _require_json_fields("email", "full_name", "password")
    result = auth_service.register(
        email=data["email"],
        full_name=data["full_name"],
        password=data["password"],
        username=data.get("username"),
        timezone=data.get("timezone", "UTC"),
    )
    return jsonify(result), 201


@auth_bp.post("/login")
@limiter.limit("5 per minute;20 per hour")
def login():
    data = _require_json_fields("email", "password")
    result = auth_service.login(email=data["email"], password=data["password"])
    return jsonify(result), 200


@auth_bp.post("/forgot-password")
@limiter.limit("3 per minute;10 per hour")
def forgot_password():
    data = _require_json_fields("email")
    result = auth_service.forgot_password(email=data["email"])
    return jsonify(result), 200


@auth_bp.post("/reset-password")
@limiter.limit("5 per minute;15 per hour")
def reset_password():
    data = _require_json_fields("token", "new_password")
    result = auth_service.reset_password(
        token=data["token"],
        new_password=data["new_password"],
    )
    return jsonify(result), 200


@auth_bp.get("/me")
@login_required
def me():
    return jsonify({"user": serialize_user(g.current_user)}), 200


@auth_bp.post("/me/deactivate")
@login_required
def deactivate_me():
    result = auth_service.deactivate_self(g.current_user)
    return jsonify(result), 200