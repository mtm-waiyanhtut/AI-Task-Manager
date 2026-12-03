from flask import Flask
from werkzeug.exceptions import HTTPException

from .exceptions import AppError


def register_error_handlers(app: Flask) -> None:
    @app.errorhandler(AppError)
    def handle_app_error(error: AppError):
        response: dict = {
            "error": error.error,
            "message": error.message,
        }
        if error.payload:
            response["details"] = error.payload
        return response, error.status_code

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
    