from __future__ import annotations

from app.api.v1.admin import routes as admin_routes
from app.extensions import db
from app.models.chat_message import ChatMessage
from app.models.user import User
from app.services.admin_service import AdminService


def _register_and_get_token(
    client,
    email: str = "adminapiuser@example.com",
    role: str = "user",
) -> tuple[int, str]:
    resp = client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "full_name": "API User",
            "password": "StrongPassword123!",
        },
    )
    assert resp.status_code == 201
    data = resp.get_json()
    user_id = data["user"]["id"]
    token = data["access_token"]

    if role != "user":
        db.session.query(User).filter_by(id=user_id).update(
            {"role": role},
            synchronize_session=False,
        )
        db.session.commit()

    return user_id, token


def test_admin_endpoints_auth_and_role_enforcement(client, monkeypatch):
    monkeypatch.setattr(admin_routes, "admin_service", AdminService())

    # Unauthenticated requests rejected
    assert client.get("/api/v1/admin/stats").status_code == 401
    assert client.get("/api/v1/admin/users").status_code == 401
    assert client.delete("/api/v1/admin/users/1/chat").status_code == 401

    # Regular user rejected with 403
    _, regular_token = _register_and_get_token(
        client,
        email="regular@example.com",
        role="user",
    )
    regular_headers = {"Authorization": f"Bearer {regular_token}"}

    assert client.get("/api/v1/admin/stats", headers=regular_headers).status_code == 403
    assert client.get("/api/v1/admin/users", headers=regular_headers).status_code == 403
    assert client.delete("/api/v1/admin/users/1/chat", headers=regular_headers).status_code == 403


def test_admin_stats_users_and_clear_chat_flow(client, task_service, monkeypatch):
    monkeypatch.setattr(admin_routes, "admin_service", AdminService())

    member_id, _ = _register_and_get_token(
        client,
        email="member@example.com",
        role="user",
    )
    _, admin_token = _register_and_get_token(
        client,
        email="admin@example.com",
        role="admin",
    )
    admin_headers = {"Authorization": f"Bearer {admin_token}"}

    task_service.create_task(
        user_id=member_id,
        title="Audit RAG pipeline",
        status="todo",
        priority="high",
    )
    db.session.add(
        ChatMessage(
            user_id=member_id,
            role="user",
            content="Show my high priority tasks",
            retrieved_task_ids=[],
        )
    )
    db.session.commit()

    # Stats endpoint
    stats_resp = client.get("/api/v1/admin/stats", headers=admin_headers)
    assert stats_resp.status_code == 200
    stats = stats_resp.get_json()["stats"]
    assert stats["total_users"] >= 2
    assert stats["total_tasks"] >= 1
    assert stats["total_chat_messages"] == 1

    # Users summary endpoint
    users_resp = client.get("/api/v1/admin/users", headers=admin_headers)
    assert users_resp.status_code == 200
    users = users_resp.get_json()["users"]
    member_row = next(u for u in users if u["id"] == member_id)
    assert member_row["email"] == "member@example.com"
    assert member_row["task_count"] == 1
    assert member_row["chat_message_count"] == 1

    # Clear target user's chat history
    clear_resp = client.delete(
        f"/api/v1/admin/users/{member_id}/chat",
        headers=admin_headers,
    )
    assert clear_resp.status_code == 200
    assert clear_resp.get_json()["deleted_count"] == 1
    assert ChatMessage.query.filter_by(user_id=member_id).count() == 0

    # Unknown user returns 404
    missing_resp = client.delete(
        "/api/v1/admin/users/999999/chat",
        headers=admin_headers,
    )
    assert missing_resp.status_code == 404