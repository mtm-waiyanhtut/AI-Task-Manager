from ..extensions import db
from .user import utcnow


class Task(db.Model):
    __tablename__ = "tasks"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    title = db.Column(db.String(255), nullable=False, index=True)
    description = db.Column(db.Text, nullable=True)
    status = db.Column(
        db.String(32),
        nullable=False,
        default="todo",
        index=True,
    )  # "todo" | "in_progress" | "completed" | "archived"
    priority = db.Column(
        db.String(32),
        nullable=False,
        default="medium",
        index=True,
    )  # "low" | "medium" | "high"
    due_date = db.Column(db.DateTime(timezone=True), nullable=True, index=True)
    completed_at = db.Column(db.DateTime(timezone=True), nullable=True)
    tags = db.Column(db.JSON, nullable=True, default=list)

    # RAG / semantic search metadata
    embedding = db.Column(db.JSON, nullable=True)
    embedding_model = db.Column(db.String(128), nullable=True)
    indexed_at = db.Column(db.DateTime(timezone=True), nullable=True)

    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=utcnow)
    updated_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        default=utcnow,
        onupdate=utcnow,
    )

    owner = db.relationship("User", back_populates="tasks")

    def __repr__(self) -> str:
        return f"<Task id={self.id} title={self.title!r} status={self.status!r}>"