
import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from sqlalchemy.engine import URL

# Charger les variables d'environnement
load_dotenv()

# Configuration de la connexion MySQL
DATABASE_URL = URL.create(
    drivername="mysql+pymysql",
    username="task_app",
    password=os.getenv("DB_PASSWORD"),
    host="localhost",
    port=3306,
    database="task_management"
)

# Créer le moteur de connexion
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True
)

# Créer les sessions
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

# Classe de base des modèles
Base = declarative_base()

# Obtenir une session de base de données
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
