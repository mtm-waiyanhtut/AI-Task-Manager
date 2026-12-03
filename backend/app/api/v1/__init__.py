from flask import Blueprint

from .auth.routes import auth_bp
from .tasks.routes import tasks_bp

api_v1_bp = Blueprint("api_v1", __name__)
api_v1_bp.register_blueprint(auth_bp)
api_v1_bp.register_blueprint(tasks_bp)
