class AppError(Exception):
    """Domain/application error that maps cleanly to an HTTP JSON response."""

    def __init__(
        self,
        message: str,
        status_code: int = 400,
        error: str = "Application Error",
        payload: dict | None = None,
    ) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code
        self.error = error
        self.payload = payload
