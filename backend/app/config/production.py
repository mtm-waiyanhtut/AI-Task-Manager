import os
from .base import BaseConfig

class ProductionConfig(BaseConfig):
    DEBUG = False
    SQLALCHEMY_DATABASE_URI = os.getenv("DATABASE_URL")
    SQLALCHEMY_BINDS = {
        "embeddings": os.getenv("EMBEDDINGS_DATABASE_URL"),
    }