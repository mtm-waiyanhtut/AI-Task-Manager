from __future__ import annotations

import pytest

from app.core.exceptions import AppError
from app.core.security import utcnow
from app.extensions import db
from app.models.chat_message import ChatMessage
from app.models.user import User


def _create_test_user(
    auth_service,
    email: str = "adminuser@example.com",
    role: str = "user",
    is_active: bool = True,
) -> int:
    result = auth_service.register(
        email=email,
        full_name="Test User",
        password="StrongPassword123!",
    )
    user_id = result["user"]["id"]
    if role != "user" or not is_active:
        db.session.query(User).filter_by(id=user_id).update(
            {"role": role, "is_active": is_active},
            synchronize_session=False,
        )
        db.session.commit()
    return user_id


def test_get_system_stats(auth_service, task_service, admin_service):
    u1_id = _create_test_user(auth_service, email="u1@example.com", role="user", is_active=True)
    _create_test_user(auth_service, email="u2@example.com", role="admin", is_active=False)

    task_service.create_task(user_id=u1_id, title="Buy groceries", status="todo", priority="medium")
    msg = ChatMessage(
        user_id=u1_id,
        role="user",
        content="What tasks do I have?",
        retrieved_task_ids=[],
        created_at=utcnow(),
    )
    db.session.add(msg)
    db.session.commit()

    stats = admin_service.get_system_stats()
    assert stats["total_users"] == 2
    assert stats["active_users"] == 1
    assert stats["total_tasks"] == 1
    assert stats["total_chat_messages"] == 1


def test_list_users_summary_includes_task_and_chat_counts(auth_service, task_service, admin_service):
    u1_id = _create_test_user(auth_service, email="alice@example.com", role="user", is_active=True)
    task_service.create_task(user_id=u1_id, title="Task A", status="todo", priority="high")
    task_service.create_task(user_id=u1_id, title="Task B", status="completed", priority="low")

    db.session.add_all(
        [
            ChatMessage(user_id=u1_id, role="user", content="Hello", retrieved_task_ids=[]),
            ChatMessage(user_id=u1_id, role="assistant", content="Hi there", retrieved_task_ids=[]),
        ]
    )
    db.session.commit()

    users = admin_service.list_users_summary()
    row = next(item for item in users if item["id"] == u1_id)
    assert row["email"] == "alice@example.com"
    assert row["role"] == "user"
    assert row["is_active"] is True
    assert row["task_count"] == 2
    assert row["chat_message_count"] == 2


def test_clear_user_chat_deletes_only_target_user_messages(auth_service, admin_service):
    target_id = _create_test_user(auth_service, email="target@example.com", role="user")
    keep_id = _create_test_user(auth_service, email="keep@example.com", role="user")

    db.session.add_all(
        [
            ChatMessage(user_id=target_id, role="user", content="Msg 1", retrieved_task_ids=[]),
            ChatMessage(user_id=target_id, role="assistant", content="Reply 1", retrieved_task_ids=[]),
            ChatMessage(user_id=keep_id, role="user", content="Keep me", retrieved_task_ids=[]),
        ]
    )
    db.session.commit()

    cleared = admin_service.clear_user_chat(target_id)
    assert cleared["user_id"] == target_id
    assert cleared["deleted_count"] == 2

    assert ChatMessage.query.filter_by(user_id=target_id).count() == 0
    assert ChatMessage.query.filter_by(user_id=keep_id).count() == 1


def test_clear_user_chat_missing_user_raises_404(app, admin_service):
    with pytest.raises(AppError) as exc_info:
        admin_service.clear_user_chat(999999)

    assert exc_info.value.status_code == 404