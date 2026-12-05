
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


# Project root directory
BASE_DIR = Path(__file__).resolve().parents[3]


class Settings(BaseSettings):
    APP_NAME: str = "BluePen"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = True

    DATABASE_URL: str

    # Authentication
    JWT_SECRET_KEY: str
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    # General file storage
    FILE_STORAGE_DIR: Path = BASE_DIR / "storage" / "files"
    FILE_STORAGE_MAX_SIZE_BYTES: int = 25 * 1024 * 1024

    # Profile picture storage
    PROFILE_PICTURE_STORAGE_DIR: Path = (
        BASE_DIR / "storage" / "profile-pictures"
    )
    PROFILE_PICTURE_MAX_SIZE_BYTES: int = 5 * 1024 * 1024

    # Gemini AI
    GEMINI_API_KEY: str | None = None
    GEMINI_MODEL: str = "gemini-2.5-flash"

    model_config = SettingsConfigDict(
        env_file=BASE_DIR / ".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )


settings = Settings()
