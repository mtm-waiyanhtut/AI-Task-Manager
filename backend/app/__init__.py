import os
from flask import Flask
from flask_cors import CORS

from .config import config_by_name
from .core.cli import register_cli
from .core.error_handlers import register_error_handlers
from .extensions import db, migrate
from .extensions import limiter
from .core.error_handlers import register_error_handlers


def create_app(config_name: str | None = None) -> Flask:
    app = Flask(__name__)

    env_name = (config_name or os.getenv("FLASK_ENV", "development")).lower()
    config_class = config_by_name.get(env_name, config_by_name["development"])
    app.config.from_object(config_class)

    # Initialize Flask extensions
    db.init_app(app)
    migrate.init_app(app, db)
    CORS(
        app,
        resources={
            r"/api/v1/*": {
                "origins": [
                    "http://localhost:5173",
                    "http://127.0.0.1:5173",
                ]
            }
        },
        allow_headers=["Content-Type", "Authorization"],
        methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    )

    # Register SQLAlchemy models so migrations detect them
    from . import models  # noqa: E402, F401

    # Register API blueprints
    from .api.v1 import api_v1_bp

    app.register_blueprint(api_v1_bp, url_prefix="/api/v1")

    # Register CLI commands and centralized error handlers
    register_cli(app)
    limiter.init_app(app)
    register_error_handlers(app)

    @app.get("/health")
    def health_check():
        return {"status": "ok"}, 200

    return app