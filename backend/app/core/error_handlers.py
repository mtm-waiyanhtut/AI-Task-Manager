from flask import Flask
from werkzeug.exceptions import HTTPException


def register_error_handlers(app: Flask) -> None:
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