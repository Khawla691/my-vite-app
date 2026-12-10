
import pytest

from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.database import get_db
from app.dependencies import get_current_user
from app.routers import router as tasks_router
from app import models


app_for_tests = FastAPI()
app_for_tests.include_router(tasks_router)


@pytest.fixture
def client(db):
    # Créer un utilisateur dans la base SQLite temporaire
    user = models.User(
        username="RouterTest",
        email="router@test.com",
        hashed_password="password_test"
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    # Remplacer les dépendances par celles de la base de test
    def override_get_db():
        yield db

    def override_get_current_user():
        return user

    app_for_tests.dependency_overrides[get_db] = override_get_db
    app_for_tests.dependency_overrides[get_current_user] = (
        override_get_current_user
    )

    with TestClient(app_for_tests) as test_client:
        yield test_client

    app_for_tests.dependency_overrides.clear()


def test_read_tasks(client):
    # Créer une tâche
    client.post(
        "/tasks/",
        json={
            "title": "Première tâche",
            "description": "Test de lecture",
            "status": "À faire"
        }
    )

    response = client.get("/tasks/")

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["title"] == "Première tâche"


def test_read_task_success(client):
    creation = client.post(
        "/tasks/",
        json={"title": "Tâche à consulter"}
    )

    task_id = creation.json()["id"]

    response = client.get(f"/tasks/{task_id}")

    assert response.status_code == 200
    assert response.json()["title"] == "Tâche à consulter"


def test_read_task_not_found(client):
    response = client.get("/tasks/999")

    assert response.status_code == 404
    assert response.json()["detail"] == "Task not found"


def test_create_task(client):
    response = client.post(
        "/tasks/",
        json={
            "title": "Nouvelle tâche",
            "description": "Créer avec API",
            "status": "À faire"
        }
    )

    assert response.status_code == 201
    assert response.json()["title"] == "Nouvelle tâche"
    assert response.json()["description"] == "Créer avec API"


def test_update_task_success(client):
    creation = client.post(
        "/tasks/",
        json={"title": "Ancien titre"}
    )

    task_id = creation.json()["id"]

    response = client.put(
        f"/tasks/{task_id}",
        json={
            "title": "Nouveau titre",
            "status": "En cours"
        }
    )

    assert response.status_code == 200
    assert response.json()["title"] == "Nouveau titre"
    assert response.json()["status"] == "En cours"


def test_update_task_not_found(client):
    response = client.put(
        "/tasks/999",
        json={"title": "Titre modifié"}
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Task not found"


def test_delete_task_success(client):
    creation = client.post(
        "/tasks/",
        json={"title": "Tâche à supprimer"}
    )

    task_id = creation.json()["id"]

    response = client.delete(f"/tasks/{task_id}")

    assert response.status_code == 200
    assert response.json()["message"] == "Task deleted successfully"


def test_delete_task_not_found(client):
    response = client.delete("/tasks/999")

    assert response.status_code == 404
    assert response.json()["detail"] == "Task not found"
