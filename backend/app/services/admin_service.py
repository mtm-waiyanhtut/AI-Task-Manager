from __future__ import annotations

from sqlalchemy import func

from ..core.db import commit_session
from ..core.exceptions import AppError
from ..extensions import db
from ..models.chat_message import ChatMessage
from ..models.task import Task
from ..models.user import User
from ..repositories.user_repository import (
    UserRepository,
    is_admin_user,
    serialize_user,
)


def _get_user_or_404(user_id: int) -> User:
    user = UserRepository.get_by_id(user_id)
    if user is None:
        raise AppError("User not found", status_code=404, error="Not Found")
    return user


class AdminService:
    """Admin metrics, user status moderation, and chat moderation."""

    @staticmethod
    def get_system_stats() -> dict[str, int]:
        total_users = db.session.query(func.count(User.id)).scalar() or 0
        active_users = (
            db.session.query(func.count(User.id))
            .filter(User.is_active.is_(True))
            .scalar()
            or 0
        )
        inactive_users = max(0, int(total_users) - int(active_users))
        total_tasks = db.session.query(func.count(Task.id)).scalar() or 0
        total_chat_messages = db.session.query(func.count(ChatMessage.id)).scalar() or 0
        return {
            "total_users": int(total_users),
            "active_users": int(active_users),
            "inactive_users": inactive_users,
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
            serialize_user(
                user,
                task_count=int(task_count),
                chat_message_count=int(chat_message_count),
            )
            for user, task_count, chat_message_count in rows
        ]

    @staticmethod
    def set_user_active_status(
        *,
        target_user_id: int,
        is_active: bool,
        actor: User | None = None,
    ) -> dict:
        user = _get_user_or_404(target_user_id)

        if not is_active:
            if actor is not None and actor.id == user.id:
                raise AppError(
                    "Use self-deactivation to deactivate your own account",
                    status_code=400,
                    error="Validation Error",
                )
            if is_admin_user(user):
                raise AppError(
                    "Admins cannot deactivate other admin accounts",
                    status_code=403,
                    error="Forbidden",
                )

        try:
            UserRepository.set_active(user, is_active)
            commit_session()
        except Exception:
            db.session.rollback()
            raise

        action_label = "activated" if is_active else "deactivated"
        return {
            "message": f"User account {action_label} for {user.email}",
            "user_id": user.id,
            "is_active": bool(user.is_active),
            "user": serialize_user(user, task_count=0, chat_message_count=0),
        }

    @staticmethod
    def clear_user_chat(target_user_id: int) -> dict:
        _get_user_or_404(target_user_id)

        try:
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
        except Exception:
            db.session.rollback()
            raise