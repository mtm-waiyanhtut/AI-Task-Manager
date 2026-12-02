import os
from .base import BaseConfig

class DevelopmentConfig(BaseConfig):
    DEBUG = True
    SQLALCHEMY_DATABASE_URI = os.getenv("DEV_DATABASE_URL")
    SQLALCHEMY_BINDS = {
        "embeddings": os.getenv("DEV_EMBEDDINGS_DATABASE_URL"),
    }