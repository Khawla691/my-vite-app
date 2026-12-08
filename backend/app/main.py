
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import engine, Base
from app import models
from app.routers import router as tasks_router
from app.auth_router import router as auth_router


app = FastAPI(
    title="Task Management API",
    description="API REST pour la gestion des tâches avec authentification",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(auth_router)
app.include_router(tasks_router)


Base.metadata.create_all(bind=engine)


@app.get("/")
def accueil():
    return {"message": "Bienvenue dans Task Management API"}
