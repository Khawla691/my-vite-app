import importlib

import app.database as database


def test_main_application_configuration(monkeypatch):

    # Empêcher toute connexion réelle à MySQL
    monkeypatch.setattr(
        database.Base.metadata,
        "create_all",
        lambda bind: None
    )

    # Importer le module principal
    main = importlib.import_module("app.main")

    # Recharger le module pour exécuter son initialisation
    main = importlib.reload(main)

    # Vérifier le titre de l'application
    assert main.app.title == "Task Management API"

    # Vérifier la version
    assert main.app.version == "1.0.0"

    # Vérifier les origines autorisées
    assert main.frontend_origins == [
        "http://localhost:5173",
        "http://localhost:8080"
    ]

    # Vérifier la route principale
    assert main.root() == {
        "message": "Task Management API is running"
    }

    # Vérifier que les routeurs sont bien inclus
    assert main.app.router.routes