from flask import Flask
from flask_limiter.errors import RateLimitExceeded
from werkzeug.exceptions import HTTPException

from .exceptions import AppError


def register_error_handlers(app: Flask) -> None:
    @app.errorhandler(AppError)
    def handle_app_error(error: AppError):
        response: dict[str, object] = {
            "error": error.error,
            "message": error.message,
        }
        if error.payload:
            response["details"] = error.payload
        return response, error.status_code

    @app.errorhandler(RateLimitExceeded)
    def handle_rate_limit_exceeded(error: RateLimitExceeded):
        response: dict[str, object] = {
            "error": "Rate Limit Exceeded",
            "message": "Too many requests. Please wait and try again.",
        }
        if error.description:
            response["details"] = {"limit": error.description}
        return response, 429

    @app.errorhandler(HTTPException)
    def handle_http_exception(error: HTTPException):
        return {
            "error": error.name,
            "message": error.description,
        }, error.code or 500

    @app.errorhandler(Exception)
    def handle_unexpected_exception(error: Exception):
        app.logger.exception("Unhandled exception: %s", error)
        return {
            "error": "Internal Server Error",
            "message": "An unexpected error occurred.",
        }, 500