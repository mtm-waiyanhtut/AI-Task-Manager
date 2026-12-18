from __future__ import annotations

from flask import Blueprint, g, jsonify, request

from ....core.exceptions import AppError
from ....services.admin_service import AdminService
from ..auth import admin_required

admin_bp = Blueprint("admin", __name__, url_prefix="/admin")
admin_service = AdminService()


@admin_bp.get("/stats")
@admin_required
def get_admin_stats():
    stats = admin_service.get_system_stats()
    return jsonify({"stats": stats}), 200


@admin_bp.get("/users")
@admin_required
def list_admin_users():
    users = admin_service.list_users_summary()
    return jsonify({"users": users, "count": len(users)}), 200


@admin_bp.delete("/users/<int:user_id>/chat")
@admin_required
def clear_user_chat(user_id: int):
    result = admin_service.clear_user_chat(user_id)
    return jsonify(result), 200


@admin_bp.patch("/users/<int:user_id>/status")
@admin_required
def update_user_status(user_id: int):
    data = request.get_json(silent=True)
    if not isinstance(data, dict) or not isinstance(data.get("is_active"), bool):
        raise AppError(
            "Request body must be a JSON object with boolean 'is_active'",
            status_code=400,
            error="Validation Error",
        )

    result = admin_service.set_user_active_status(
        target_user_id=user_id,
        is_active=data["is_active"],
        actor=g.current_user,
    )
    return jsonify(result), 200