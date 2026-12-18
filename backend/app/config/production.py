from app.core.exceptions import AppError
from .base import BaseConfig, build_db_settings, require_env


class ProductionConfig(BaseConfig):
    DEBUG = False
    SECRET_KEY = require_env("SECRET_KEY")
    _db = build_db_settings("", allow_defaults=False)
    SQLALCHEMY_DATABASE_URI = _db["SQLALCHEMY_DATABASE_URI"]
    SQLALCHEMY_BINDS = _db["SQLALCHEMY_BINDS"]

    @classmethod
    def validate(cls) -> None:
        super().validate()
        if cls.SECRET_KEY == "dev-secret-key-change-me":
            raise AppError(
                message="ProductionConfig cannot use the default SECRET_KEY.",
                status_code=500,
                error="Configuration Error",
            )