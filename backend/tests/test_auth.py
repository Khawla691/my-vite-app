
import pytest

from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.auth_router import router as auth_router
from app.database import get_db


# Application de test isolée pour les routes d'authentification
app_for_tests = FastAPI()
app_for_tests.include_router(auth_router)


@pytest.fixture
def client(db):
    # Utiliser la base SQLite temporaire définie dans conftest.py
    def override_get_db():
        yield db

    app_for_tests.dependency_overrides[get_db] = override_get_db

    with TestClient(app_for_tests) as test_client:
        yield test_client

    app_for_tests.dependency_overrides.clear()


def test_register_success(client):
    response = client.post(
        "/auth/register",
        json={
            "username": "KhawlaTest",
            "email": "khawla@test.com",
            "password": "password123"
        }
    )

    assert response.status_code == 201

    data = response.json()
    assert data["username"] == "KhawlaTest"
    assert data["email"] == "khawla@test.com"
    assert "password" not in data
    assert "hashed_password" not in data


def test_register_duplicate_email(client):
    user_data = {
        "username": "UserTest",
        "email": "duplicate@test.com",
        "password": "password123"
    }

    first_response = client.post("/auth/register", json=user_data)
    second_response = client.post("/auth/register", json=user_data)

    assert first_response.status_code == 201
    assert second_response.status_code == 400


def test_login_success(client):
    client.post(
        "/auth/register",
        json={
            "username": "LoginTest",
            "email": "login@test.com",
            "password": "password123"
        }
    )

    response = client.post(
        "/auth/login",
        data={
            "username": "login@test.com",
            "password": "password123"
        }
    )

    assert response.status_code == 200

    data = response.json()
    assert data["access_token"]
    assert data["token_type"] == "bearer"


def test_login_wrong_password(client):
    client.post(
        "/auth/register",
        json={
            "username": "UserTest",
            "email": "wrongpassword@test.com",
            "password": "password123"
        }
    )

    response = client.post(
        "/auth/login",
        data={
            "username": "wrongpassword@test.com",
            "password": "incorrect123"
        }
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Email ou mot de passe incorrect"
    assert response.headers["www-authenticate"] == "Bearer"


def test_login_unknown_user(client):
    response = client.post(
        "/auth/login",
        data={
            "username": "unknown@test.com",
            "password": "password123"
        }
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Email ou mot de passe incorrect"
