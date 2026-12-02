from flask import Blueprint

api_v1_bp = Blueprint("api_v1", __name__)

# Import feature route modules here so their routes register on api_v1_bp, e.g.:
# from .auth import routes as auth_routes  # noqa: E402, F401
# from .tasks import routes as task_routes  # noqa: E402, F401