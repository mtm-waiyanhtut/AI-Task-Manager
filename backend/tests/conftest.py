import hashlib
from pathlib import Path
import sys

from dotenv import load_dotenv
import pytest

ROOT_DIR = Path(__file__).resolve().parents[1]
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

load_dotenv(ROOT_DIR / ".env", override=False)

from app import create_app
from app.extensions import db
from app.repositories.embedding_repository import EmbeddingRepository
from app.repositories.task_repository import TaskRepository
from app.repositories.user_repository import UserRepository
from app.services.auth_service import AuthService
from app.services.embedding_service import EmbeddingService
from app.services.task_service import TaskService
from app.services.admin_service import AdminService

EMBEDDING_DIMS = 384


def fake_embed_text(text: str, dims: int = EMBEDDING_DIMS) -> list[float]:
    digest = hashlib.sha256(text.encode("utf-8")).digest()
    return [digest[i % len(digest)] / 255.0 for i in range(dims)]


@pytest.fixture
def app():
    app = create_app("testing")
    with app.app_context():
        db.create_all()
        yield app
        db.session.remove()
        db.drop_all()


@pytest.fixture
def client(app):
    return app.test_client()


@pytest.fixture
def user_repo(app):
    return UserRepository()


@pytest.fixture
def auth_service(app, user_repo):
    return AuthService(user_repo=user_repo)


@pytest.fixture
def task_repo(app):
    return TaskRepository()


@pytest.fixture
def embedding_repo(app):
    return EmbeddingRepository()


@pytest.fixture
def embedding_service(app, embedding_repo):
    return EmbeddingService(
        embedding_repo=embedding_repo,
        embed_fn=fake_embed_text,
        model_name="test-stub-embedder",
    )


@pytest.fixture
def task_service(app, task_repo, embedding_service):
    return TaskService(
        task_repo=task_repo,
        embedding_service=embedding_service,
    )

@pytest.fixture
def admin_service(app):
    return AdminService()