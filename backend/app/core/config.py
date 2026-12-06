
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

        # Storage provider
    STORAGE_PROVIDER: str = "local"

    # Supabase Storage
    SUPABASE_URL: str | None = None
    SUPABASE_SERVICE_ROLE_KEY: str | None = None

    SUPABASE_FILES_BUCKET: str = "files"
    SUPABASE_PROFILE_PICTURES_BUCKET: str = "profile-pictures"

    # Gemini AI
    GEMINI_API_KEY: str | None = None
    GEMINI_MODEL: str = "gemini-2.5-flash"

        # Password reset
    PASSWORD_RESET_TOKEN_EXPIRE_MINUTES: int = 30
    PASSWORD_RESET_COOLDOWN_SECONDS: int = 60

    # Frontend URL used in password-reset emails
    FRONTEND_BASE_URL: str = "http://localhost:5173"

    # Email / SMTP configuration
    SMTP_HOST: str | None = None
    SMTP_PORT: int = 587
    SMTP_USERNAME: str | None = None
    SMTP_PASSWORD: str | None = None

    SMTP_FROM_EMAIL: str | None = None
    SMTP_FROM_NAME: str = "BluePen"

    SMTP_USE_TLS: bool = True
    SMTP_USE_SSL: bool = False

    model_config = SettingsConfigDict(
        env_file=BASE_DIR / ".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )


settings = Settings()
