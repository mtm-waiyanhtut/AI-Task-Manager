from __future__ import annotations

import click
from flask import Flask

from ..core.db import commit_session
from ..extensions import db
from ..models.user import User
from ..repositories.user_repository import UserRepository, is_admin_user


def _resolve_user(email: str | None, user_id: int | None) -> User:
    if not email and user_id is None:
        raise click.UsageError("Provide either --email or --user-id.")

    if email and user_id is not None:
        raise click.UsageError("Provide either --email or --user-id, not both.")

    if email:
        cleaned_email = email.strip().lower()
        user = UserRepository.get_by_email(cleaned_email)
        identifier = cleaned_email
    else:
        user = UserRepository.get_by_id(user_id)  # type: ignore[arg-type]
        identifier = f"id={user_id}"

    if user is None:
        raise click.ClickException(f"User not found ({identifier}).")

    return user


def _commit_cli_change() -> None:
    try:
        commit_session()
    except Exception as exc:
        db.session.rollback()
        raise click.ClickException(f"Database error: {exc}") from exc


def _set_user_active(email: str | None, user_id: int | None, target_active: bool) -> None:
    user = _resolve_user(email=email, user_id=user_id)

    if bool(user.is_active) is target_active:
        state_label = "active" if target_active else "deactivated"
        click.echo(f"User {user.email} (id={user.id}) is already {state_label}.")
        return

    UserRepository.set_active(user, target_active)
    _commit_cli_change()
    action_label = "Activated" if target_active else "Deactivated"
    click.echo(f"{action_label} user {user.email} (id={user.id}).")


def register_cli(app: Flask) -> None:
    @app.cli.command("promote-admin")
    @click.option("--email", default=None, help="Email address of the user to promote.")
    @click.option("--user-id", "user_id", type=int, default=None, help="User ID to promote.")
    def promote_admin(email: str | None, user_id: int | None) -> None:
        """Promote an existing user to admin."""
        user = _resolve_user(email=email, user_id=user_id)

        if is_admin_user(user):
            click.echo(f"User {user.email} is already an admin.")
            return

        if hasattr(user, "role"):
            setattr(user, "role", "admin")
        elif hasattr(user, "is_admin"):
            setattr(user, "is_admin", True)
        else:
            raise click.ClickException("User model has no 'role' or 'is_admin' attribute.")

        _commit_cli_change()
        click.echo(f"Promoted {user.email} (id={user.id}) to admin.")

    @app.cli.command("activate-user")
    @click.option("--email", default=None, help="Email address of the user to activate.")
    @click.option("--user-id", "user_id", type=int, default=None, help="User ID to activate.")
    def activate_user(email: str | None, user_id: int | None) -> None:
        """Activate a deactivated user or admin account."""
        _set_user_active(email=email, user_id=user_id, target_active=True)

    @app.cli.command("deactivate-user")
    @click.option("--email", default=None, help="Email address of the user to deactivate.")
    @click.option("--user-id", "user_id", type=int, default=None, help="User ID to deactivate.")
    def deactivate_user(email: str | None, user_id: int | None) -> None:
        """Deactivate an active user or admin account."""
        _set_user_active(email=email, user_id=user_id, target_active=False)