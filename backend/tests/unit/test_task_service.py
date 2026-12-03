from datetime import timedelta
import pytest

from app.core.exceptions import AppError
from app.core.security import utcnow
from app.models.task_embedding import TaskEmbedding


def _create_test_user(auth_service, email: str = "taskuser@example.com"):
    result = auth_service.register(
        email=email,
        full_name="Task User",
        password="StrongPassword123!",
    )
    return result["user"]["id"]


def test_create_get_update_delete_task_and_embedding_sync(
    auth_service, task_service, embedding_repo
):
    user_id = _create_test_user(auth_service)

    created = task_service.create_task(
        user_id=user_id,
        title="Prepare quarterly presentation",
        description="Slide deck for engineering leadership",
        status="todo",
        priority="high",
        tags=["Work", "work", "Slides"],
    )
    task_id = created["id"]

    assert created["title"] == "Prepare quarterly presentation"
    assert created["status"] == "todo"
    assert created["priority"] == "high"
    assert created["tags"] == ["Work", "Slides"]
    assert created["completed_at"] is None
    assert created["indexed_at"] is not None

    emb = TaskEmbedding.query.filter_by(task_id=task_id, user_id=user_id, chunk_index=0).first()
    assert emb is not None
    assert "Prepare quarterly presentation" in emb.content

    fetched = task_service.get_task(user_id=user_id, task_id=task_id)
    assert fetched["id"] == task_id

    updated = task_service.update_task(
        user_id=user_id,
        task_id=task_id,
        updates={"status": "completed", "priority": "medium"},
    )
    assert updated["status"] == "completed"
    assert updated["priority"] == "medium"
    assert updated["completed_at"] is not None

    deleted = task_service.delete_task(user_id=user_id, task_id=task_id)
    assert deleted["message"] == "Task deleted successfully"
    assert TaskEmbedding.query.filter_by(task_id=task_id, user_id=user_id).first() is None

    with pytest.raises(AppError) as exc_info:
        task_service.get_task(user_id=user_id, task_id=task_id)
    assert exc_info.value.status_code == 404


def test_ownership_enforcement_returns_403(auth_service, task_service):
    owner_id = _create_test_user(auth_service, email="owner@example.com")
    other_id = _create_test_user(auth_service, email="other@example.com")

    task = task_service.create_task(user_id=owner_id, title="Private task")
    task_id = task["id"]

    with pytest.raises(AppError) as get_err:
        task_service.get_task(user_id=other_id, task_id=task_id)
    assert get_err.value.status_code == 403

    with pytest.raises(AppError) as patch_err:
        task_service.update_task(user_id=other_id, task_id=task_id, updates={"title": "Hacked"})
    assert patch_err.value.status_code == 403

    with pytest.raises(AppError) as del_err:
        task_service.delete_task(user_id=other_id, task_id=task_id)
    assert del_err.value.status_code == 403


def test_dashboard_stats_counts_and_overdue(auth_service, task_service, task_repo):
    user_id = _create_test_user(auth_service, email="stats@example.com")
    past_due = (utcnow() - timedelta(days=2)).isoformat()
    future_due = (utcnow() + timedelta(days=3)).isoformat()

    task_service.create_task(
        user_id=user_id,
        title="Overdue todo task",
        status="todo",
        priority="high",
        due_date=past_due,
    )
    task_service.create_task(
        user_id=user_id,
        title="In progress task",
        status="in_progress",
        priority="medium",
        due_date=future_due,
    )
    task_service.create_task(
        user_id=user_id,
        title="Completed task",
        status="completed",
        priority="low",
    )
    task_service.create_task(
        user_id=user_id,
        title="Archived task",
        status="archived",
        priority="low",
    )

    stats = task_service.get_dashboard_stats(user_id=user_id)
    assert stats["total"] == 4
    assert stats["todo"] == 1
    assert stats["in_progress"] == 1
    assert stats["completed"] == 1
    assert stats["archived"] == 1
    assert stats["high_priority"] == 1
    assert stats["overdue"] == 1


def test_list_filtering_and_validation_errors(auth_service, task_service):
    user_id = _create_test_user(auth_service, email="filter@example.com")

    task_service.create_task(
        user_id=user_id,
        title="Write API docs",
        description="Document endpoints",
        status="todo",
        priority="high",
    )
    task_service.create_task(
        user_id=user_id,
        title="Old archived item",
        status="archived",
        priority="low",
    )

    active_list = task_service.list_tasks(user_id=user_id)
    assert active_list["total"] == 1
    assert active_list["items"][0]["title"] == "Write API docs"

    with_archived = task_service.list_tasks(user_id=user_id, include_archived=True)
    assert with_archived["total"] == 2

    with pytest.raises(AppError) as bad_status:
        task_service.create_task(user_id=user_id, title="Bad", status="invalid_status")
    assert bad_status.value.status_code == 400
    