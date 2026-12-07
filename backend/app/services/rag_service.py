from __future__ import annotations

from datetime import datetime, timezone
from typing import Any

from ..core.db import commit_session
from ..core.exceptions import AppError
from ..core.security import utcnow
from ..models.chat_message import ChatMessage
from ..models.task import Task
from ..repositories.task_repository import TaskRepository
from .embedding_service import EmbeddingService
from .llm_service import LLMService

DEFAULT_HISTORY_LIMIT = 12
DEFAULT_RETRIEVAL_LIMIT = 15


class RAGService:
    def __init__(
        self,
        *,
        llm_service: LLMService | None = None,
        embedding_service: EmbeddingService | None = None,
        task_repo: TaskRepository | None = None,
        history_limit: int = DEFAULT_HISTORY_LIMIT,
        retrieval_limit: int = DEFAULT_RETRIEVAL_LIMIT,
    ) -> None:
        self.llm_service = llm_service or LLMService()
        self.embedding_service = embedding_service or EmbeddingService()
        self.task_repo = task_repo or TaskRepository()
        self.history_limit = history_limit
        self.retrieval_limit = retrieval_limit

    @staticmethod
    def _serialize_message(msg: ChatMessage) -> dict[str, Any]:
        return {
            "id": msg.id,
            "user_id": msg.user_id,
            "role": msg.role,
            "content": msg.content,
            "retrieved_task_ids": msg.retrieved_task_ids or [],
            "created_at": msg.created_at.isoformat() if msg.created_at else None,
        }

    @staticmethod
    def _is_overdue(task: Task, now: datetime) -> bool:
        if not task.due_date:
            return False
        if task.status in {"completed", "archived"}:
            return False
        due = task.due_date
        if due.tzinfo is None:
            due = due.replace(tzinfo=timezone.utc)
        return due < now

    def _gather_context_tasks(self, user_id: int, query: str) -> list[Task]:
        # Combine semantic matches with user's active/recent tasks for reliable answers.
        tasks_by_id: dict[int, Task] = {}

        # 1. Semantic matches from pgvector
        try:
            matches = self.embedding_service.semantic_search(
                user_id=user_id,
                query=query,
                limit=min(self.retrieval_limit, 3),
            )
            for match in matches:
                task_id = match.get("task_id")
                if task_id is not None:
                    task = self.task_repo.get_by_id_for_user(task_id, user_id)
                    if task is not None:
                        tasks_by_id[task.id] = task
        except Exception:
            # Semantic search is best-effort; fallback to task list below
            pass

        # 2. Supplement with user's current tasks (including archived only if asked)
        include_archived = "archiv" in query.lower()
        recent_tasks, _ = self.task_repo.list_for_user(
            user_id,
            include_archived=include_archived,
            limit=self.retrieval_limit,
            offset=0,
        )
        for task in recent_tasks:
            if len(tasks_by_id) >= self.retrieval_limit and task.id not in tasks_by_id:
                continue
            tasks_by_id.setdefault(task.id, task)

        return list(tasks_by_id.values())[: self.retrieval_limit]

    def _build_system_prompt(self, tasks: list[Task], now: datetime) -> str:
        if not tasks:
            task_block = "No tasks found for this user."
        else:
            lines: list[str] = []
            for t in tasks:
                overdue_flag = "YES" if self._is_overdue(t, now) else "NO"
                due_str = t.due_date.isoformat() if t.due_date else "none"
                tags_str = ", ".join(t.tags) if t.tags else "none"
                desc_str = (t.description or "").strip() or "none"
                lines.append(
                    f"- [Task #{t.id}] Title: {t.title} | Status: {t.status} | "
                    f"Priority: {t.priority} | Due: {due_str} | Overdue: {overdue_flag} | "
                    f"Tags: {tags_str} | Description: {desc_str}"
                )
            task_block = "\n".join(lines)

        return (
            "You are a helpful, read-only task assistant. "
            "Answer questions ONLY using the user's tasks listed below and the prior conversation.\n"
            "Rules:\n"
            "1. Never invent tasks, deadlines, statuses, or details not present in the context.\n"
            "2. Cite relevant tasks by title and #ID (for example: 'Fix Login Bug (#12)').\n"
            "3. If a question cannot be answered from the provided tasks, say clearly that you don't have that information.\n"
            "4. Do not claim you created, updated, completed, or deleted any tasks.\n"
            f"Current UTC time: {now.isoformat()}\n\n"
            f"User Tasks:\n{task_block}"
        )

    def get_history(self, user_id: int, *, limit: int = 100) -> list[dict[str, Any]]:
        if limit < 1 or limit > 200:
            raise AppError("Limit must be between 1 and 200", status_code=400)

        rows = (
            ChatMessage.query.filter_by(user_id=user_id)
            .order_by(ChatMessage.created_at.asc(), ChatMessage.id.asc())
            .limit(limit)
            .all()
        )
        return [self._serialize_message(row) for row in rows]

    def clear_history(self, user_id: int) -> dict[str, Any]:
        deleted_count = (
            ChatMessage.query.filter_by(user_id=user_id)
            .delete(synchronize_session=False)
        )
        commit_session()
        return {
            "message": "Chat history cleared",
            "deleted_count": deleted_count,
        }

    def send_message(self, user_id: int, message_text: str) -> dict[str, Any]:
        cleaned = (message_text or "").strip()
        if not cleaned:
            raise AppError("Message content is required", status_code=400)
        if len(cleaned) > 4000:
            raise AppError(
                "Message must be 4000 characters or fewer",
                status_code=400,
            )

        # Fetch prior turns before appending the new user message
        recent_rows = (
            ChatMessage.query.filter_by(user_id=user_id)
            .order_by(ChatMessage.created_at.desc(), ChatMessage.id.desc())
            .limit(self.history_limit)
            .all()
        )
        recent_rows.reverse()
        history_payload = [
            {"role": row.role, "content": row.content} for row in recent_rows
        ]

        now = utcnow()
        context_tasks = self._gather_context_tasks(user_id=user_id, query=cleaned)
        system_prompt = self._build_system_prompt(context_tasks, now)

        reply_text = self.llm_service.generate_reply(
            system_prompt=system_prompt,
            history=history_payload,
            user_message=cleaned,
        )

        cited_task_ids = [t.id for t in context_tasks]

        user_msg = ChatMessage(
            user_id=user_id,
            role="user",
            content=cleaned,
            retrieved_task_ids=[],
            created_at=now,
        )
        assistant_msg = ChatMessage(
            user_id=user_id,
            role="assistant",
            content=reply_text,
            retrieved_task_ids=cited_task_ids,
            created_at=utcnow(),
        )

        db_messages = [user_msg, assistant_msg]
        from ..extensions import db

        db.session.add_all(db_messages)
        commit_session()

        return {
            "user_message": self._serialize_message(user_msg),
            "assistant_message": self._serialize_message(assistant_msg),
            "retrieved_task_ids": cited_task_ids,
        }