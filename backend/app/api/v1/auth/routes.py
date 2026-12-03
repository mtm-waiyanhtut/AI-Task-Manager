from flask import Blueprint, g, jsonify, request

from ....services.auth_service import AuthService
from .dependencies import login_required

auth_bp = Blueprint("auth", __name__, url_prefix="/auth")
auth_service = AuthService()


@auth_bp.post("/register")
def register():
    data = request.get_json(silent=True) or {}
    email = data.get("email", "")
    full_name = data.get("full_name", "")
    password = data.get("password", "")
    username = data.get("username")
    timezone = data.get("timezone", "UTC")

    if not email or not full_name or not password:
        return jsonify({
            "error": "Validation Error",
            "message": "email, full_name, and password are required",
        }), 400

    result = auth_service.register(
        email=email,
        full_name=full_name,
        password=password,
        username=username,
        timezone=timezone,
    )
    return jsonify(result), 201


@auth_bp.post("/login")
def login():
    data = request.get_json(silent=True) or {}
    email = data.get("email", "")
    password = data.get("password", "")

    if not email or not password:
        return jsonify({
            "error": "Validation Error",
            "message": "email and password are required",
        }), 400

    result = auth_service.login(email=email, password=password)
    return jsonify(result), 200


@auth_bp.post("/forgot-password")
def forgot_password():
    data = request.get_json(silent=True) or {}
    email = data.get("email", "")
    if not email:
        return jsonify({
            "error": "Validation Error",
            "message": "email is required",
        }), 400

    result = auth_service.forgot_password(email=email)
    return jsonify(result), 200


@auth_bp.post("/reset-password")
def reset_password():
    data = request.get_json(silent=True) or {}
    token = data.get("token", "")
    new_password = data.get("new_password", "")

    if not token or not new_password:
        return jsonify({
            "error": "Validation Error",
            "message": "token and new_password are required",
        }), 400

    result = auth_service.reset_password(token=token, new_password=new_password)
    return jsonify(result), 200


@auth_bp.get("/me")
@login_required
def me():
    return jsonify({"user": auth_service._serialize_user(g.current_user)}), 200