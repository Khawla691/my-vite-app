from app.config import get_frontend_origins


def test_frontend_origins_custom(monkeypatch):
    """
    Vérifie la récupération des origines personnalisées.
    """
    monkeypatch.setenv(
        "FRONTEND_ORIGINS",
        "http://localhost:8080, https://example.com"
    )

    result = get_frontend_origins()

    assert result == [
        "http://localhost:8080",
        "https://example.com"
    ]


def test_frontend_origins_default(monkeypatch):
    """
    Vérifie les origines utilisées par défaut
    lorsque FRONTEND_ORIGINS n'est pas définie.
    """
    monkeypatch.delenv("FRONTEND_ORIGINS", raising=False)

    result = get_frontend_origins()

    assert result == [
        "http://localhost:5173",
        "http://localhost:8080"
    ]


def test_frontend_origins_ignores_empty_values(monkeypatch):
    """
    Vérifie que les valeurs vides sont ignorées.
    """
    monkeypatch.setenv(
        "FRONTEND_ORIGINS",
        "http://localhost:8080, , https://example.com,"
    )

    result = get_frontend_origins()

    assert result == [
        "http://localhost:8080",
        "https://example.com"
    ]