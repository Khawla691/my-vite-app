import os


def get_frontend_origins():
    origins = os.getenv(
        "FRONTEND_ORIGINS",
        "http://localhost:5173,http://localhost:8080"
    )

    return [
        origin.strip()
        for origin in origins.split(",")
        if origin.strip()
    ]