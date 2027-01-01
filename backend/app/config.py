from functools import lru_cache
from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    APP_NAME: str = "Synvidra AI"
    APP_VERSION: str = "0.1.0"
    WHISPER_MODEL: str = "small"
    DATABASE_URL: str = ""
    CHROMA_DIR: str = str(BACKEND_DIR / "vector_db")
    UPLOAD_DIR: str = str(BACKEND_DIR / "downloades")

    model_config = SettingsConfigDict(
        env_file=str(BACKEND_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()
