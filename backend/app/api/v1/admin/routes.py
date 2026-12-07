from __future__ import annotations

from flask import Blueprint, jsonify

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