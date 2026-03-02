from __future__ import annotations

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Application settings – loaded from .env or environment variables."""

    PROJECT_NAME: str = "UrbanShield AI"
    API_V1_PREFIX: str = ""

    # Database
    DATABASE_URL: str = "sqlite:///./urban.db"

    # CORS
    CORS_ORIGINS: list[str] = ["http://localhost:5173"]

    # Ollama
    OLLAMA_BASE_URL: str = "http://localhost:11434"
    OLLAMA_MODEL: str = "llama3.2"

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}


settings = Settings()
