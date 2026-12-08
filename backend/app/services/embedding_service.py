from __future__ import annotations

from collections.abc import Callable
import os

from ..core.exceptions import AppError
from ..core.security import utcnow
from ..extensions import db
from ..models.task import Task
from ..repositories.embedding_repository import EmbeddingRepository

EmbedTextFn = Callable[[str], list[float]]


class EmbeddingService:
    def __init__(
        self,
        embedding_repo: EmbeddingRepository | None = None,
        embed_fn: EmbedTextFn | None = None,
        model_name: str | None = None,
    ) -> None:
        self.embedding_repo = embedding_repo or EmbeddingRepository()
        self.model_name = model_name or os.getenv(
            "EMBEDDING_MODEL_NAME", "sentence-transformers/all-MiniLM-L6-v2"
        )
        self._embed_fn = embed_fn

    def _get_embed_fn(self) -> EmbedTextFn:
        if self._embed_fn is not None:
            return self._embed_fn

        try:
            from sentence_transformers import SentenceTransformer
        except ImportError as exc:
            raise AppError(
                "sentence-transformers is not installed; install it or provide an embedder",
                status_code=500,
            ) from exc

        model = SentenceTransformer(self.model_name)

        def _encode(text: str) -> list[float]:
            vec = model.encode(text, normalize_embeddings=True)
            return vec.tolist() if hasattr(vec, "tolist") else list(vec)

        self._embed_fn = _encode
        return self._embed_fn

    @staticmethod
    def build_task_text(task: Task) -> str:
        parts = [f"Title: {task.title}"]
        if task.description:
            parts.append(f"Description: {task.description}")
        parts.append(f"Status: {task.status}")
        parts.append(f"Priority: {task.priority}")
        if task.tags:
            parts.append(f"Tags: {', '.join(task.tags)}")
        return "\n".join(parts)

    def sync_task(self, task: Task) -> bool:
        content = self.build_task_text(task)
        vector = self._get_embed_fn()(content)
        try:
            self.embedding_repo.upsert_primary_chunk(
                task_id=task.id,
                user_id=task.user_id,
                content=content,
                embedding=vector,
                embedding_model=self.model_name,
                chunk_index=0,
            )
            task.indexed_at = utcnow()
            db.session.commit()
            return True
        except Exception:
            db.session.rollback()
            raise

    def remove_task_embedding(self, task_id: int, user_id: int) -> None:
        try:
            self.embedding_repo.delete_by_task(task_id=task_id, user_id=user_id)
            db.session.commit()
        except Exception:
            db.session.rollback()
            raise

    def semantic_search(
        self,
        *,
        user_id: int,
        query: str,
        limit: int = 10,
    ) -> list[dict]:
        cleaned = (query or "").strip()
        if not cleaned:
            raise AppError("Search query is required", status_code=400)
        if limit < 1 or limit > 50:
            raise AppError("Limit must be between 1 and 50", status_code=400)

        query_vec = self._get_embed_fn()(cleaned)
        matches = self.embedding_repo.search_similar_for_user(
            user_id=user_id,
            query_embedding=query_vec,
            limit=limit,
        )
        return [
            {
                "task_id": row.task_id,
                "chunk_index": row.chunk_index,
                "content": row.content,
                "score": round(max(0.0, 1.0 - distance), 4),
                "distance": round(distance, 4),
            }
            for row, distance in matches
        ]