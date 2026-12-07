from __future__ import annotations

from sqlalchemy import func

from ..core.db import commit_session
from ..core.exceptions import AppError
from ..extensions import db
from ..models.chat_message import ChatMessage
from ..models.task import Task
from ..models.user import User


class AdminService:
    """Lightweight read-only metrics and chat moderation for admins."""

    @staticmethod
    def get_system_stats() -> dict[str, int]:
        total_users = db.session.query(func.count(User.id)).scalar() or 0
        active_users = (
            db.session.query(func.count(User.id))
            .filter(User.is_active.is_(True))
            .scalar()
            or 0
        )
        total_tasks = db.session.query(func.count(Task.id)).scalar() or 0
        total_chat_messages = db.session.query(func.count(ChatMessage.id)).scalar() or 0
        return {
            "total_users": int(total_users),
            "active_users": int(active_users),
            "total_tasks": int(total_tasks),
            "total_chat_messages": int(total_chat_messages),
        }

    @staticmethod
    def list_users_summary() -> list[dict]:
        task_counts = (
            db.session.query(
                Task.user_id.label("user_id"),
                func.count(Task.id).label("task_count"),
            )
            .group_by(Task.user_id)
            .subquery()
        )
        msg_counts = (
            db.session.query(
                ChatMessage.user_id.label("user_id"),
                func.count(ChatMessage.id).label("chat_message_count"),
            )
            .group_by(ChatMessage.user_id)
            .subquery()
        )

        rows = (
            db.session.query(
                User,
                func.coalesce(task_counts.c.task_count, 0).label("task_count"),
                func.coalesce(msg_counts.c.chat_message_count, 0).label("chat_message_count"),
            )
            .outerjoin(task_counts, User.id == task_counts.c.user_id)
            .outerjoin(msg_counts, User.id == msg_counts.c.user_id)
            .order_by(User.id.asc())
            .all()
        )

        return [
            {
                "id": user.id,
                "email": user.email,
                "username": user.username,
                "full_name": user.full_name,
                "role": user.role,
                "is_active": user.is_active,
                "task_count": int(task_count),
                "chat_message_count": int(chat_message_count),
                "last_login_at": user.last_login_at.isoformat() if user.last_login_at else None,
            }
            for user, task_count, chat_message_count in rows
        ]

    @staticmethod
    def clear_user_chat(target_user_id: int) -> dict:
        user = db.session.get(User, target_user_id)
        if user is None:
            raise AppError("User not found", status_code=404, error="Not Found")

        deleted_count = (
            ChatMessage.query.filter_by(user_id=target_user_id)
            .delete(synchronize_session=False)
        )
        commit_session()
        return {
            "message": f"Chat history cleared for user {target_user_id}",
            "user_id": target_user_id,
            "deleted_count": deleted_count,
        }