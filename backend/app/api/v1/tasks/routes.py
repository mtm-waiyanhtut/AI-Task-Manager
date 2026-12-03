from flask import Blueprint, g, jsonify, request

from ....core.exceptions import AppError
from ....services.task_service import TaskService
from ..auth.dependencies import login_required

tasks_bp = Blueprint("tasks", __name__, url_prefix="/tasks")
task_service = TaskService()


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


def _parse_bool_arg(name: str, default: bool = False) -> bool:
    raw = request.args.get(name)
    if raw is None:
        return default
    cleaned = raw.strip().lower()
    if cleaned in {"1", "true", "yes"}:
        return True
    if cleaned in {"0", "false", "no"}:
        return False
    raise AppError(
        f"Invalid {name}; must be a boolean",
        status_code=400,
        error="Validation Error",
    )


@tasks_bp.post("")
@login_required
def create_task():
    data = request.get_json(silent=True) or {}
    if not isinstance(data, dict):
        raise AppError(
            "Request body must be a JSON object",
            status_code=400,
            error="Validation Error",
        )

    title = data.get("title", "")
    if not isinstance(title, str) or not title.strip():
        raise AppError(
            "title is required",
            status_code=400,
            error="Validation Error",
        )

    task = task_service.create_task(
        user_id=g.current_user.id,
        title=title,
        description=data.get("description"),
        status=data.get("status", "todo"),
        priority=data.get("priority", "medium"),
        due_date=data.get("due_date"),
        tags=data.get("tags"),
    )
    return jsonify({"task": task}), 201


@tasks_bp.get("")
@login_required
def list_tasks():
    result = task_service.list_tasks(
        user_id=g.current_user.id,
        status=request.args.get("status"),
        priority=request.args.get("priority"),
        search=request.args.get("search"),
        include_archived=_parse_bool_arg("include_archived", False),
        limit=_parse_int_arg("limit", 50),
        offset=_parse_int_arg("offset", 0),
    )
    return jsonify(result), 200


@tasks_bp.get("/stats")
@login_required
def get_task_stats():
    stats = task_service.get_dashboard_stats(user_id=g.current_user.id)
    return jsonify({"stats": stats}), 200


@tasks_bp.get("/<int:task_id>")
@login_required
def get_task(task_id: int):
    task = task_service.get_task(user_id=g.current_user.id, task_id=task_id)
    return jsonify({"task": task}), 200


@tasks_bp.patch("/<int:task_id>")
@login_required
def update_task(task_id: int):
    data = request.get_json(silent=True)
    if not isinstance(data, dict) or not data:
        raise AppError(
            "Request body must be a non-empty JSON object",
            status_code=400,
            error="Validation Error",
        )

    task = task_service.update_task(
        user_id=g.current_user.id,
        task_id=task_id,
        updates=data,
    )
    return jsonify({"task": task}), 200


@tasks_bp.delete("/<int:task_id>")
@login_required
def delete_task(task_id: int):
    result = task_service.delete_task(user_id=g.current_user.id, task_id=task_id)
    return jsonify(result), 200


@tasks_bp.get("/semantic-search")
@login_required
def semantic_search():
    query = request.args.get("q", "")
    limit = _parse_int_arg("limit", 10)
    result = task_service.semantic_search(
        user_id=g.current_user.id,
        query=query,
        limit=limit,
    )
    return jsonify(result), 200
