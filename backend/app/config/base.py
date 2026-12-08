import os
from dotenv import load_dotenv

from app.core.exceptions import AppError

load_dotenv()


def _config_error(message: str) -> AppError:
    return AppError(
        message=message,
        status_code=500,
        error="Configuration Error",
    )


def _parse_bool_env(name: str, default: bool) -> bool:
    raw = (os.getenv(name) or "").strip().lower()
    if not raw:
        return default
    return raw in {"1", "true", "yes", "on"}


def require_env(name: str) -> str:
    value = (os.getenv(name) or "").strip()
    if not value:
        raise _config_error(
            f"Missing required environment variable '{name}'. Set it in your .env or environment."
        )
    return value


def get_env_default(name: str, default: str) -> str:
    value = (os.getenv(name) or "").strip()
    return value or default


def build_db_settings(prefix: str, *, allow_defaults: bool = False) -> dict[str, object]:
    db_var = f"{prefix}DATABASE_URL"
    emb_var = f"{prefix}EMBEDDINGS_DATABASE_URL"

    if allow_defaults:
        db_uri = get_env_default(
            db_var, "mysql+pymysql://root:password@127.0.0.1:3306/ai_task_manager"
        )
        emb_uri = get_env_default(
            emb_var, "postgresql+psycopg2://postgres:password@127.0.0.1:5432/ai_task_embeddings"
        )
    else:
        db_uri = require_env(db_var)
        emb_uri = require_env(emb_var)

    return {
        "SQLALCHEMY_DATABASE_URI": db_uri,
        "SQLALCHEMY_BINDS": {
            "embeddings": emb_uri,
        },
    }


class BaseConfig:
    SECRET_KEY = get_env_default("SECRET_KEY", "dev-secret-key-change-me")
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    JSON_SORT_KEYS = False

    # Flask-Limiter configuration
    RATELIMIT_ENABLED = _parse_bool_env("RATELIMIT_ENABLED", True)
    RATELIMIT_DEFAULT = get_env_default("RATELIMIT_DEFAULT", "120 per minute;2000 per hour")
    RATELIMIT_STORAGE_URI = get_env_default("RATELIMIT_STORAGE_URI", "memory://")
    RATELIMIT_HEADERS_ENABLED = _parse_bool_env("RATELIMIT_HEADERS_ENABLED", True)

    @classmethod
    def validate(cls) -> None:
        if not getattr(cls, "SECRET_KEY", None):
            raise _config_error("SECRET_KEY must not be empty.")