
from app import crud, schemas, models


def creer_utilisateur(db, email):
    utilisateur = models.User(
        username="TestUser",
        email=email,
        hashed_password="mot_de_passe_test"
    )
    db.add(utilisateur)
    db.commit()
    db.refresh(utilisateur)
    return utilisateur


# Test 1 : création d'une tâche
def test_create_task(db):
    user = creer_utilisateur(db, "user1@test.com")

    task_data = schemas.TaskCreate(
        title="Apprendre les tests unitaires",
        description="Tester la fonction create_task",
        status="À faire"
    )

    task = crud.create_task(db, task_data, user.id)

    assert task.id is not None
    assert task.title == "Apprendre les tests unitaires"
    assert task.user_id == user.id


# Test 2 : récupération des tâches d'un utilisateur
def test_get_tasks(db):
    user = creer_utilisateur(db, "user2@test.com")

    task_data = schemas.TaskCreate(
        title="Première tâche",
        description="Test récupération"
    )

    crud.create_task(db, task_data, user.id)

    tasks = crud.get_tasks(db, user.id)

    assert len(tasks) == 1
    assert tasks[0].title == "Première tâche"


# Test 3 : récupération d'une tâche par son identifiant
def test_get_task(db):
    user = creer_utilisateur(db, "user3@test.com")

    task_data = schemas.TaskCreate(
        title="Tâche à rechercher"
    )

    created_task = crud.create_task(db, task_data, user.id)

    task = crud.get_task(db, created_task.id, user.id)

    assert task is not None
    assert task.title == "Tâche à rechercher"


# Test 4 : modification d'une tâche
def test_update_task(db):
    user = creer_utilisateur(db, "user4@test.com")

    task_data = schemas.TaskCreate(
        title="Ancien titre"
    )

    created_task = crud.create_task(db, task_data, user.id)

    update_data = schemas.TaskUpdate(
        title="Nouveau titre",
        status="En cours"
    )

    updated_task = crud.update_task(
        db,
        created_task.id,
        update_data,
        user.id
    )

    assert updated_task.title == "Nouveau titre"
    assert updated_task.status == "En cours"

# Test 5 : suppression d'une tâche
def test_delete_task(db):
    user = creer_utilisateur(db, "user5@test.com")

    task_data = schemas.TaskCreate(
        title="Tâche à supprimer"
    )

    created_task = crud.create_task(db, task_data, user.id)

    result = crud.delete_task(db, created_task.id, user.id)

    assert result is True

    deleted_task = crud.get_task(db, created_task.id, user.id)

    assert deleted_task is None


# Test 6 : un utilisateur ne peut pas accéder à la tâche d'un autre
def test_user_cannot_access_other_user_task(db):
    user1 = creer_utilisateur(db, "user6@test.com")
    user2 = creer_utilisateur(db, "user7@test.com")

    task_data = schemas.TaskCreate(
        title="Tâche privée de user1"
    )

    task = crud.create_task(db, task_data, user1.id)

    # User2 essaie de récupérer la tâche de User1
    result = crud.get_task(db, task.id, user2.id)

    assert result is None

    # User2 essaie de modifier cette tâche
    update_data = schemas.TaskUpdate(title="Modification interdite")

    updated_task = crud.update_task(
        db, task.id, update_data, user2.id
    )

    assert updated_task is None

    # User2 essaie de supprimer cette tâche
    deleted = crud.delete_task(db, task.id, user2.id)

    assert deleted is False
