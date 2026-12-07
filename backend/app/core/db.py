from __future__ import annotations

from ..core.exceptions import AppError
from ..extensions import db


def commit_session() -> None:
    try:
        db.session.commit()
    except AppError:
        db.session.rollback()
        raise
    except Exception as exc:
        db.session.rollback()
        raise AppError(
            "Database transaction failed",
            status_code=500,
        ) from exc


def rollback_session() -> None:
    db.session.rollback()