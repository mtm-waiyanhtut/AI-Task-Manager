import os
from .development import DevelopmentConfig
from .production import ProductionConfig
from .testing import TestingConfig

config_by_name = {
    "development": DevelopmentConfig,
    "testing": TestingConfig,
    "production": ProductionConfig,
}


def resolve_config(env_name: str | None = None):
    selected = (env_name or os.getenv("FLASK_ENV") or "development").strip().lower()
    config_cls = config_by_name.get(selected)
    if config_cls is None:
        valid = ", ".join(sorted(config_by_name))
        raise ValueError(f"Unknown configuration '{selected}'. Expected one of: {valid}.")
    config_cls.validate()
    return config_cls