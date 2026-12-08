
from pydantic import BaseModel, EmailStr
from typing import Optional


# Inscription
class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str


# Réponse utilisateur
class UserResponse(BaseModel):
    id: int
    username: str
    email: EmailStr

    class Config:
        from_attributes = True


# Connexion
class UserLogin(BaseModel):
    email: EmailStr
    password: str


# Token JWT
class Token(BaseModel):
    access_token: str
    token_type: str


# Création d'une tâche
class TaskCreate(BaseModel):
    title: str
    description: Optional[str] = None
    status: str = "À faire"


# Modification d'une tâche
class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None


# Réponse d'une tâche
class TaskResponse(BaseModel):
    id: int
    title: str
    description: Optional[str] = None
    status: str

    class Config:
        from_attributes = True
