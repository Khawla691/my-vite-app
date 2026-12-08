
from sqlalchemy.orm import Session
from app import models, schemas
from app.security import hash_password


# =========================
# Gestion des utilisateurs
# =========================

def get_user_by_email(db: Session, email: str):
    return db.query(models.User).filter(
        models.User.email == email
    ).first()


def create_user(db: Session, user: schemas.UserCreate):
    new_user = models.User(
        username=user.username,
        email=user.email,
        hashed_password=hash_password(user.password)
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user


# =========================
# Gestion des tâches
# =========================

def get_tasks(db: Session, user_id: int):
    return db.query(models.Task).filter(
        models.Task.user_id == user_id
    ).all()


def get_task(db: Session, task_id: int, user_id: int):
    return db.query(models.Task).filter(
        models.Task.id == task_id,
        models.Task.user_id == user_id
    ).first()


def create_task(db: Session, task: schemas.TaskCreate, user_id: int):
    new_task = models.Task(
        **task.model_dump(),
        user_id=user_id
    )

    db.add(new_task)
    db.commit()
    db.refresh(new_task)

    return new_task


def update_task(
    db: Session,
    task_id: int,
    task: schemas.TaskUpdate,
    user_id: int
):
    db_task = get_task(db, task_id, user_id)

    if db_task is None:
        return None

    for key, value in task.model_dump(exclude_unset=True).items():
        setattr(db_task, key, value)

    db.commit()
    db.refresh(db_task)

    return db_task


def delete_task(db: Session, task_id: int, user_id: int):
    db_task = get_task(db, task_id, user_id)

    if db_task is None:
        return False

    db.delete(db_task)
    db.commit()

    return True
