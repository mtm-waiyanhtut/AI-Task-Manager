from __future__ import annotations

from flask import Blueprint, g, jsonify, request

from ....core.exceptions import AppError
from ....services.rag_service import RAGService
from ..auth.dependencies import login_required

chat_bp = Blueprint("chat", __name__, url_prefix="/chat")
rag_service = RAGService()


def _parse_int_arg(name: str, default: int) -> int:
    raw = request.args.get(name)
    if raw is None or raw == "":
        return default
    try:
        return int(raw)
    except ValueError as exc:
        raise AppError(
            f"Invalid {name}; must be an integer",
            status_code=400,
            error="Validation Error",
        ) from exc


@chat_bp.get("/messages")
@login_required
def list_messages():
    limit = _parse_int_arg("limit", 100)
    messages = rag_service.get_history(user_id=g.current_user.id, limit=limit)
    return jsonify({"messages": messages, "count": len(messages)}), 200


@chat_bp.post("/messages")
@login_required
def send_message():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        raise AppError(
            "Request body must be a JSON object",
            status_code=400,
            error="Validation Error",
        )

    message = data.get("message", "")
    if not isinstance(message, str) or not message.strip():
        raise AppError(
            "message is required",
            status_code=400,
            error="Validation Error",
        )

    result = rag_service.send_message(
        user_id=g.current_user.id,
        message_text=message,
    )
    return jsonify(result), 201


@chat_bp.delete("/messages")
@login_required
def clear_messages():
    result = rag_service.clear_history(user_id=g.current_user.id)
    return jsonify(result), 200