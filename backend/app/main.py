from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_frontend_origins
from app.database import engine, Base
from app import models
from app.routers import router as tasks_router
from app.auth_router import router as auth_router


# Création de l'application FastAPI
app = FastAPI(
    title="Task Management API",
    version="1.0.0"
)


# Récupération des origines autorisées du frontend
frontend_origins = get_frontend_origins()


# Configuration CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=frontend_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# Inclusion des routes
app.include_router(tasks_router)
app.include_router(auth_router)


# Route principale
@app.get("/")
def root():
    return {
        "message": "Task Management API is running"
    }


# Création des tables de la base de données
Base.metadata.create_all(bind=engine)