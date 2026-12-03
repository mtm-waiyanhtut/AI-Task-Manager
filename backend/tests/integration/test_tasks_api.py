from app.api.v1.tasks import routes as task_routes


def _register_and_get_token(client, email: str = "apiuser@example.com") -> str:
    resp = client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "full_name": "API User",
            "password": "StrongPassword123!",
        },
    )
    assert resp.status_code == 201
    return resp.get_json()["access_token"]


def test_tasks_crud_stats_and_semantic_search_endpoints(client, task_service, monkeypatch):
    monkeypatch.setattr(task_routes, "task_service", task_service)

    token = _register_and_get_token(client)
    headers = {"Authorization": f"Bearer {token}"}

    # Unauthenticated request rejected
    unauth = client.get("/api/v1/tasks")
    assert unauth.status_code == 401

    # Create task
    create_resp = client.post(
        "/api/v1/tasks",
        json={
            "title": "Deploy PostgreSQL pgvector index",
            "description": "Verify HNSW cosine index on task_embeddings",
            "priority": "high",
            "tags": ["database", "rag"],
        },
        headers=headers,
    )
    assert create_resp.status_code == 201
    task = create_resp.get_json()["task"]
    task_id = task["id"]

    # List tasks
    list_resp = client.get("/api/v1/tasks", headers=headers)
    assert list_resp.status_code == 200
    assert list_resp.get_json()["total"] == 1

    # Get single task
    get_resp = client.get(f"/api/v1/tasks/{task_id}", headers=headers)
    assert get_resp.status_code == 200
    assert get_resp.get_json()["task"]["title"] == "Deploy PostgreSQL pgvector index"

    # Update task
    patch_resp = client.patch(
        f"/api/v1/tasks/{task_id}",
        json={"status": "completed"},
        headers=headers,
    )
    assert patch_resp.status_code == 200
    assert patch_resp.get_json()["task"]["status"] == "completed"

    # Stats endpoint
    stats_resp = client.get("/api/v1/tasks/stats", headers=headers)
    assert stats_resp.status_code == 200
    stats = stats_resp.get_json()["stats"]
    assert stats["total"] == 1
    assert stats["completed"] == 1

    # Semantic search endpoint
    search_resp = client.get(
        "/api/v1/tasks/semantic-search",
        query_string={"q": "pgvector database index", "limit": 5},
        headers=headers,
    )
    assert search_resp.status_code == 200
    assert search_resp.get_json()["count"] >= 1

    # Delete task
    del_resp = client.delete(f"/api/v1/tasks/{task_id}", headers=headers)
    assert del_resp.status_code == 200

    missing_resp = client.get(f"/api/v1/tasks/{task_id}", headers=headers)
    assert missing_resp.status_code == 404
    