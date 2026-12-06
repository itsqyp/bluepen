from functools import lru_cache

from app.core.config import settings
from app.storage.base import StorageBackend
from app.storage.file_local import FileLocalStorage
from app.storage.supabase_storage import SupabaseStorage


@lru_cache(maxsize=1)
def get_file_storage() -> StorageBackend:
    """
    Return the configured general file-storage provider.
    """

    provider = settings.STORAGE_PROVIDER.lower()

    if provider == "local":
        return FileLocalStorage()

    if provider == "supabase":
        return SupabaseStorage(
            bucket_name=settings.SUPABASE_FILES_BUCKET,
        )

    raise ValueError(
        f"Unsupported storage provider: {provider}"
    )