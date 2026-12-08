from flask import Blueprint

from .auth.routes import auth_bp
from .tasks.routes import tasks_bp
from .chat.routes import chat_bp
from .admin.routes import admin_bp
from .docs.routes import docs_bp

api_v1_bp = Blueprint("api_v1", __name__)
api_v1_bp.register_blueprint(auth_bp)
api_v1_bp.register_blueprint(tasks_bp)
api_v1_bp.register_blueprint(chat_bp)
api_v1_bp.register_blueprint(admin_bp)
api_v1_bp.register_blueprint(docs_bp)
