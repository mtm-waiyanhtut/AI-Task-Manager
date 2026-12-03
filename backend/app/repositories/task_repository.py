from __future__ import annotations

from datetime import datetime
from sqlalchemy import case, func

from ..extensions import db
from ..models.task import Task


class TaskRepository:
    @staticmethod
    def create(task: Task) -> Task:
        db.session.add(task)
        db.session.commit()
        return task

    @staticmethod
    def get_by_id(task_id: int) -> Task | None:
        return db.session.get(Task, task_id)

    @staticmethod
    def get_by_id_for_user(task_id: int, user_id: int) -> Task | None:
        return Task.query.filter_by(id=task_id, user_id=user_id).first()

    @staticmethod
    def list_for_user(
        user_id: int,
        *,
        status: str | None = None,
        priority: str | None = None,
        search: str | None = None,
        include_archived: bool = False,
        limit: int = 50,
        offset: int = 0,
    ) -> tuple[list[Task], int]:
        query = Task.query.filter(Task.user_id == user_id)

        if status:
            query = query.filter(Task.status == status)
        elif not include_archived:
            query = query.filter(Task.status != "archived")

        if priority:
            query = query.filter(Task.priority == priority)

        if search:
            pattern = f"%{search.strip()}%"
            query = query.filter(
                db.or_(
                    Task.title.ilike(pattern),
                    Task.description.ilike(pattern),
                )
            )

        total = query.order_by(None).count()

        tasks = (
            query.order_by(
                Task.due_date.is_(None),
                Task.due_date.asc(),
                Task.created_at.desc(),
            )
            .limit(limit)
            .offset(offset)
            .all()
        )
        return tasks, total

    @staticmethod
    def update(task: Task) -> Task:
        db.session.commit()
        return task

    @staticmethod
    def delete(task: Task) -> None:
        db.session.delete(task)
        db.session.commit()

    @staticmethod
    def get_stats_for_user(user_id: int, now: datetime) -> dict[str, int]:
        row = (
            db.session.query(
                func.count(Task.id).label("total"),
                func.sum(case((Task.status == "todo", 1), else_=0)).label("todo"),
                func.sum(case((Task.status == "in_progress", 1), else_=0)).label(
                    "in_progress"
                ),
                func.sum(case((Task.status == "completed", 1), else_=0)).label(
                    "completed"
                ),
                func.sum(case((Task.status == "archived", 1), else_=0)).label(
                    "archived"
                ),
                func.sum(case((Task.priority == "high", 1), else_=0)).label(
                    "high_priority"
                ),
                func.sum(
                    case(
                        (
                            db.and_(
                                Task.due_date.isnot(None),
                                Task.due_date < now,
                                Task.status.notin_(["completed", "archived"]),
                            ),
                            1,
                        ),
                        else_=0,
                    )
                ).label("overdue"),
            )
            .filter(Task.user_id == user_id)
            .one()
        )

        return {
            "total": int(row.total or 0),
            "todo": int(row.todo or 0),
            "in_progress": int(row.in_progress or 0),
            "completed": int(row.completed or 0),
            "archived": int(row.archived or 0),
            "high_priority": int(row.high_priority or 0),
            "overdue": int(row.overdue or 0),
        }