from __future__ import annotations

from ..core.security import utcnow
from ..extensions import db


class ChatMessage(db.Model):
    __tablename__ = "chat_messages"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    role = db.Column(db.String(32), nullable=False, index=True)  # "user" | "assistant"
    content = db.Column(db.Text, nullable=False)
    retrieved_task_ids = db.Column(db.JSON, nullable=True, default=list)

    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=utcnow, index=True)

    def __repr__(self) -> str:
        return f"<ChatMessage id={self.id} user_id={self.user_id} role={self.role!r}>"