from pgvector.sqlalchemy import Vector
from ..extensions import db
from .user import utcnow


class TaskEmbedding(db.Model):
    __tablename__ = "task_embeddings"
    __bind_key__ = "embeddings"

    id = db.Column(db.Integer, primary_key=True)
    task_id = db.Column(db.Integer, nullable=False, index=True)
    user_id = db.Column(db.Integer, nullable=False, index=True)
    chunk_index = db.Column(db.Integer, nullable=False, default=0)
    content = db.Column(db.Text, nullable=False)
    embedding_model = db.Column(db.String(128), nullable=False)
    embedding = db.Column(Vector(1536), nullable=False)

    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=utcnow)
    updated_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        default=utcnow,
        onupdate=utcnow,
    )

    __table_args__ = (
        db.Index(
            "ix_task_embeddings_vector_cosine",
            "embedding",
            postgresql_using="hnsw",
            postgresql_with={"m": 16, "ef_construction": 64},
            postgresql_ops={"embedding": "vector_cosine_ops"},
        ),
    )

    def __repr__(self) -> str:
        return f"<TaskEmbedding id={self.id} task_id={self.task_id} chunk={self.chunk_index}>"