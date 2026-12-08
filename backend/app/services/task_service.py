from __future__ import annotations

from datetime import datetime, timezone

from ..core.db import commit_session
from ..core.exceptions import AppError
from ..core.security import utcnow
from ..extensions import db
from ..models.task import Task
from ..repositories.task_repository import TaskRepository
from .embedding_service import EmbeddingService

ALLOWED_STATUSES = {"todo", "in_progress", "completed", "archived"}
ALLOWED_PRIORITIES = {"low", "medium", "high"}
EMBEDDING_TRIGGER_FIELDS = {"title", "description", "status", "priority", "tags"}


class TaskService:
    def __init__(
        self,
        task_repo: TaskRepository | None = None,
        embedding_service: EmbeddingService | None = None,
        sync_embeddings: bool = True,
    ) -> None:
        self.task_repo = task_repo or TaskRepository()
        self.embedding_service = embedding_service or EmbeddingService()
        self.sync_embeddings = sync_embeddings

    @staticmethod
    def _parse_due_date(value: str | datetime | None) -> datetime | None:
        if value is None:
            return None
        if isinstance(value, datetime):
            dt = value
        elif isinstance(value, str):
            raw = value.strip()
            if not raw:
                return None
            if raw.endswith("Z"):
                raw = raw[:-1] + "+00:00"
            try:
                dt = datetime.fromisoformat(raw)
            except ValueError as exc:
                raise AppError(
                    "Invalid due_date format; use ISO-8601 datetime",
                    status_code=400,
                ) from exc
        else:
            raise AppError("Invalid due_date value", status_code=400)

        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt

    @staticmethod
    def _validate_status(status: str) -> str:
        normalized = status.strip().lower()
        if normalized not in ALLOWED_STATUSES:
            raise AppError(
                f"Invalid status; allowed values: {sorted(ALLOWED_STATUSES)}",
                status_code=400,
            )
        return normalized

    @staticmethod
    def _validate_priority(priority: str) -> str:
        normalized = priority.strip().lower()
        if normalized not in ALLOWED_PRIORITIES:
            raise AppError(
                f"Invalid priority; allowed values: {sorted(ALLOWED_PRIORITIES)}",
                status_code=400,
            )
        return normalized

    @staticmethod
    def _normalize_tags(tags: list[str] | None) -> list[str]:
        if tags is None:
            return []
        if not isinstance(tags, list) or not all(isinstance(t, str) for t in tags):
            raise AppError("Tags must be a list of strings", status_code=400)
        cleaned: list[str] = []
        seen: set[str] = set()
        for tag in tags:
            item = tag.strip()
            if item and item.lower() not in seen:
                seen.add(item.lower())
                cleaned.append(item)
        return cleaned

    @staticmethod
    def _serialize_task(task: Task) -> dict:
        return {
            "id": task.id,
            "user_id": task.user_id,
            "title": task.title,
            "description": task.description,
            "status": task.status,
            "priority": task.priority,
            "due_date": task.due_date.isoformat() if task.due_date else None,
            "completed_at": task.completed_at.isoformat() if task.completed_at else None,
            "tags": task.tags or [],
            "indexed_at": task.indexed_at.isoformat() if task.indexed_at else None,
            "created_at": task.created_at.isoformat() if task.created_at else None,
            "updated_at": task.updated_at.isoformat() if task.updated_at else None,
        }

    def _sync_embedding(self, task: Task) -> None:
        if not self.sync_embeddings:
            return

        self.embedding_service.sync_task(task)
        self.task_repo.update(task)

    def create_task(
        self,
        user_id: int,
        *,
        title: str,
        description: str | None = None,
        status: str = "todo",
        priority: str = "medium",
        due_date: str | datetime | None = None,
        tags: list[str] | None = None,
    ) -> dict:
        cleaned_title = (title or "").strip()
        if not cleaned_title:
            raise AppError("Title is required", status_code=400)
        if len(cleaned_title) > 255:
            raise AppError("Title must be 255 characters or fewer", status_code=400)

        validated_status = self._validate_status(status)
        validated_priority = self._validate_priority(priority)
        parsed_due_date = self._parse_due_date(due_date)
        normalized_tags = self._normalize_tags(tags)

        now = utcnow()
        task = Task(
            user_id=user_id,
            title=cleaned_title,
            description=description.strip() if isinstance(description, str) else description,
            status=validated_status,
            priority=validated_priority,
            due_date=parsed_due_date,
            completed_at=now if validated_status == "completed" else None,
            tags=normalized_tags,
        )

        try:
            created = self.task_repo.create(task)
            self._sync_embedding(created)
            commit_session()
            return self._serialize_task(created)
        except Exception:
            db.session.rollback()
            raise

    def list_tasks(
        self,
        user_id: int,
        *,
        status: str | None = None,
        priority: str | None = None,
        search: str | None = None,
        include_archived: bool = False,
        limit: int = 50,
        offset: int = 0,
    ) -> dict:
        validated_status = self._validate_status(status) if status else None
        validated_priority = self._validate_priority(priority) if priority else None

        if limit < 1 or limit > 100:
            raise AppError("Limit must be between 1 and 100", status_code=400)
        if offset < 0:
            raise AppError("Offset must be 0 or greater", status_code=400)

        tasks, total = self.task_repo.list_for_user(
            user_id,
            status=validated_status,
            priority=validated_priority,
            search=search,
            include_archived=include_archived,
            limit=limit,
            offset=offset,
        )
        return {
            "items": [self._serialize_task(t) for t in tasks],
            "total": total,
            "limit": limit,
            "offset": offset,
        }

    def get_task(self, user_id: int, task_id: int) -> dict:
        task = self.task_repo.get_by_id(task_id)
        if not task:
            raise AppError("Task not found", status_code=404)
        if task.user_id != user_id:
            raise AppError("Not authorized to access this task", status_code=403)
        return self._serialize_task(task)

    def update_task(self, user_id: int, task_id: int, updates: dict) -> dict:
        task = self.task_repo.get_by_id(task_id)
        if not task:
            raise AppError("Task not found", status_code=404)
        if task.user_id != user_id:
            raise AppError("Not authorized to modify this task", status_code=403)

        if "title" in updates:
            cleaned_title = (updates["title"] or "").strip()
            if not cleaned_title:
                raise AppError("Title cannot be empty", status_code=400)
            if len(cleaned_title) > 255:
                raise AppError("Title must be 255 characters or fewer", status_code=400)
            task.title = cleaned_title

        if "description" in updates:
            desc = updates["description"]
            task.description = desc.strip() if isinstance(desc, str) else desc

        if "priority" in updates and updates["priority"] is not None:
            task.priority = self._validate_priority(updates["priority"])

        if "due_date" in updates:
            task.due_date = self._parse_due_date(updates["due_date"])

        if "tags" in updates:
            task.tags = self._normalize_tags(updates["tags"])

        if "status" in updates and updates["status"] is not None:
            new_status = self._validate_status(updates["status"])
            task.status = new_status
            if new_status == "completed" and task.completed_at is None:
                task.completed_at = utcnow()
            elif new_status != "completed":
                task.completed_at = None

        content_changed = any(k in updates for k in EMBEDDING_TRIGGER_FIELDS)
        if content_changed:
            task.indexed_at = None

        try:
            updated = self.task_repo.update(task)
            if content_changed:
                self._sync_embedding(updated)
            commit_session()
            return self._serialize_task(updated)
        except Exception:
            db.session.rollback()
            raise

    def delete_task(self, user_id: int, task_id: int) -> dict:
        task = self.task_repo.get_by_id(task_id)
        if not task:
            raise AppError("Task not found", status_code=404)
        if task.user_id != user_id:
            raise AppError("Not authorized to delete this task", status_code=403)

        try:
            if self.sync_embeddings:
                try:
                    self.embedding_service.remove_task_embedding(
                        task_id=task.id, user_id=user_id
                    )
                except Exception:
                    pass

            self.task_repo.delete(task)
            commit_session()
            return {"message": "Task deleted successfully"}
        except Exception:
            db.session.rollback()
            raise

    def get_dashboard_stats(self, user_id: int) -> dict:
        return self.task_repo.get_stats_for_user(user_id, now=utcnow())

    def semantic_search(
        self,
        user_id: int,
        query: str,
        limit: int = 10,
        *,
        include_archived: bool = False,
    ) -> dict:
        cleaned_query = (query or "").strip()
        if not cleaned_query:
            return {"results": [], "count": 0}

        safe_limit = max(1, min(limit, 50))
        fetch_limit = safe_limit * 2 if not include_archived else safe_limit

        matches = self.embedding_service.semantic_search(
            user_id=user_id,
            query=cleaned_query,
            limit=fetch_limit,
        )
        if not matches:
            return {"results": [], "count": 0}

        results: list[dict] = []
        seen_ids: set[int] = set()

        for match in matches:
            task_id = match.get("task_id")
            if task_id is None or task_id in seen_ids:
                continue
            seen_ids.add(task_id)

            task = self.task_repo.get_by_id_for_user(task_id, user_id)
            if task is None:
                continue
            if not include_archived and getattr(task, "status", None) == "archived":
                continue

            results.append(
                {
                    "score": match.get("score"),
                    "distance": match.get("distance"),
                    "task": self._serialize_task(task),
                }
            )
            if len(results) >= safe_limit:
                break

        return {"results": results, "count": len(results)}