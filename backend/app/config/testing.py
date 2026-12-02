import os
from .base import BaseConfig

class TestingConfig(BaseConfig):
    TESTING = True
    SQLALCHEMY_DATABASE_URI = os.getenv("TEST_DATABASE_URL")
    SQLALCHEMY_BINDS = {
        "embeddings": os.getenv("TEST_EMBEDDINGS_DATABASE_URL"),
    }