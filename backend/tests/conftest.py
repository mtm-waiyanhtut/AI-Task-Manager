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
from app.repositories.user_repository import UserRepository
from app.services.auth_service import AuthService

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