from .base import BaseConfig, build_db_settings

_db = build_db_settings("DEV_", allow_defaults=True)


class DevelopmentConfig(BaseConfig):
    DEBUG = True
    SQLALCHEMY_DATABASE_URI = _db["SQLALCHEMY_DATABASE_URI"]
    SQLALCHEMY_BINDS = _db["SQLALCHEMY_BINDS"]