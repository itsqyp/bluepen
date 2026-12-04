
from app.storage.base import StorageBackend
from app.storage.local import LocalStorage


def get_profile_picture_storage() -> StorageBackend:
    """
    Return the configured profile-picture storage provider.

    Replace this factory when adding Cloudinary or S3 support.
    """

    return LocalStorage()


__all__ = [
    "StorageBackend",
    "get_profile_picture_storage",
]
