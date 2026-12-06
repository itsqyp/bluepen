from functools import lru_cache

from app.core.config import settings
from app.storage.base import StorageBackend
from app.storage.local import LocalStorage
from app.storage.supabase_storage import SupabaseStorage


@lru_cache(maxsize=1)
def get_profile_picture_storage() -> StorageBackend:
    """
    Return the configured profile-picture storage provider.
    """

    provider = settings.STORAGE_PROVIDER.lower()

    if provider == "local":
        return LocalStorage()

    if provider == "supabase":
        return SupabaseStorage(
            bucket_name=settings.SUPABASE_PROFILE_PICTURES_BUCKET,
        )

    raise ValueError(
        f"Unsupported storage provider: {provider}"
    )


__all__ = [
    "StorageBackend",
    "get_profile_picture_storage",
]