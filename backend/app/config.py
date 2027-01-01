from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_NAME: str = "Synvidra AI"
    APP_VERSION: str = "0.1.0"
    WHISPER_MODEL: str = "small"
    DATABASE_URL: str = ""
    CHROMA_DIR: str = "vector_db"
    UPLOAD_DIR: str = "downloades"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()
