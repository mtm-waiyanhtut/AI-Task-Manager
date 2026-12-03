from __future__ import annotations

from ..extensions import db
from ..models.task_embedding import TaskEmbedding


class EmbeddingRepository:
    @staticmethod
    def upsert_primary_chunk(
        *,
        task_id: int,
        user_id: int,
        content: str,
        embedding: list[float],
        embedding_model: str,
        chunk_index: int = 0,
    ) -> TaskEmbedding:
        record = TaskEmbedding.query.filter_by(
            task_id=task_id,
            user_id=user_id,
            chunk_index=chunk_index,
        ).first()

        if record is None:
            record = TaskEmbedding(
                task_id=task_id,
                user_id=user_id,
                chunk_index=chunk_index,
                content=content,
                embedding_model=embedding_model,
                embedding=embedding,
            )
            db.session.add(record)
        else:
            record.content = content
            record.embedding_model = embedding_model
            record.embedding = embedding

        db.session.commit()
        return record

    @staticmethod
    def delete_by_task(task_id: int, user_id: int) -> int:
        deleted = TaskEmbedding.query.filter_by(
            task_id=task_id,
            user_id=user_id,
        ).delete(synchronize_session=False)
        db.session.commit()
        return deleted

    @staticmethod
    def search_similar_for_user(
        *,
        user_id: int,
        query_embedding: list[float],
        limit: int = 10,
    ) -> list[tuple[TaskEmbedding, float]]:
        distance_expr = TaskEmbedding.embedding.cosine_distance(query_embedding).label(
            "distance"
        )
        rows = (
            db.session.query(TaskEmbedding, distance_expr)
            .filter(TaskEmbedding.user_id == user_id)
            .order_by(distance_expr.asc())
            .limit(limit)
            .all()
        )
        return [(embedding_row, float(distance)) for embedding_row, distance in rows]