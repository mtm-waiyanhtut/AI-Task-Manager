from .base import BaseConfig, build_db_settings

_db = build_db_settings("TEST_", allow_defaults=True)


class TestingConfig(BaseConfig):
    TESTING = True
    SQLALCHEMY_DATABASE_URI = _db["SQLALCHEMY_DATABASE_URI"]
    SQLALCHEMY_BINDS = _db["SQLALCHEMY_BINDS"]