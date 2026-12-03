from datetime import timedelta
import pytest

from app.core.exceptions import AppError
from app.core.security import utcnow


def test_register_and_login_success(auth_service):
    created = auth_service.register(
        email="alice@example.com",
        full_name="Alice Walker",
        password="Password123!",
        username="alicew",
        timezone="Asia/Yangon",
    )

    assert created["access_token"]
    assert created["user"]["email"] == "alice@example.com"
    assert created["user"]["username"] == "alicew"
    assert created["user"]["timezone"] == "Asia/Yangon"
    assert created["user"]["role"] == "user"

    logged_in = auth_service.login("alice@example.com", "Password123!")
    assert logged_in["access_token"]
    assert logged_in["user"]["last_login_at"] is not None


def test_register_duplicate_email_raises_409(auth_service):
    auth_service.register("dup@example.com", "Dup User", "Password123!")

    with pytest.raises(AppError) as exc_info:
        auth_service.register("dup@example.com", "Another User", "Password123!")

    assert exc_info.value.status_code == 409


def test_login_wrong_password_raises_401(auth_service):
    auth_service.register("bob@example.com", "Bob Lee", "RightPassword1!")

    with pytest.raises(AppError) as exc_info:
        auth_service.login("bob@example.com", "WrongPassword!")

    assert exc_info.value.status_code == 401


def test_login_inactive_user_raises_403(auth_service, user_repo):
    created = auth_service.register("inactive@example.com", "Inactive User", "Password123!")
    user = user_repo.get_by_id(created["user"]["id"])
    user.is_active = False
    from app.extensions import db
    db.session.commit()

    with pytest.raises(AppError) as exc_info:
        auth_service.login("inactive@example.com", "Password123!")

    assert exc_info.value.status_code == 403


def test_forgot_and_reset_password_flow(auth_service):
    auth_service.register("reset@example.com", "Reset User", "OldPassword1!")

    forgot_res = auth_service.forgot_password("reset@example.com")
    reset_token = forgot_res.get("reset_token")
    assert reset_token

    reset_res = auth_service.reset_password(reset_token, "NewPassword1!")
    assert reset_res["message"] == "Password has been reset successfully"

    # Old password no longer works; new password works
    with pytest.raises(AppError) as exc_info:
        auth_service.login("reset@example.com", "OldPassword1!")
    assert exc_info.value.status_code == 401

    login_res = auth_service.login("reset@example.com", "NewPassword1!")
    assert login_res["access_token"]


def test_expired_reset_token_raises_400(auth_service, user_repo):
    created = auth_service.register("exp@example.com", "Exp User", "Password123!")
    forgot_res = auth_service.forgot_password("exp@example.com")

    user = user_repo.get_by_id(created["user"]["id"])
    user.reset_token_expires_at = utcnow() - timedelta(minutes=1)
    from app.extensions import db
    db.session.commit()

    with pytest.raises(AppError) as exc_info:
        auth_service.reset_password(forgot_res["reset_token"], "NewPassword1!")

    assert exc_info.value.status_code == 400