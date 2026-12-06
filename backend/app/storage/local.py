
import uuid

from pathlib import Path

from app.core.config import settings
from app.storage.base import StorageBackend, StoredObject


class LocalStorage(StorageBackend):
    """
    Local filesystem implementation of the storage interface.
    """

    URL_PREFIX = "/media/profile-pictures"

    def __init__(self) -> None:
        self.storage_dir = settings.PROFILE_PICTURE_STORAGE_DIR
        self.storage_dir.mkdir(parents=True, exist_ok=True)

    def save(
        self,
        content: bytes,
        extension: str,
    ) -> StoredObject:
        """
        Save an image using a randomly generated filename.
        """

        allowed_extensions = {".jpg", ".png", ".webp"}

        if extension not in allowed_extensions:
            raise ValueError("Unsupported image extension.")

        key = f"{uuid.uuid4().hex}{extension}"

        destination = self.storage_dir / key

        with destination.open("xb") as file:
            file.write(content)

        return StoredObject(
            key=key,
            url=f"{self.URL_PREFIX}/{key}",
        )

    def read(self, key: str) -> bytes:
        """
        Read a profile picture from local storage.
        """

        if not key or Path(key).name != key:
            raise ValueError("Invalid storage key.")

        if not key.endswith((".jpg", ".png", ".webp")):
            raise ValueError("Invalid storage key.")

        destination = (self.storage_dir / key).resolve()

        if destination.parent != self.storage_dir.resolve():
            raise ValueError("Invalid storage path.")

        if not destination.is_file():
            raise FileNotFoundError("Stored image not found.")

        return destination.read_bytes()

    def delete(self, key: str) -> None:
        """
        Delete an image using its storage key.
        """

        # Only allow generated filenames.
        if not key or Path(key).name != key:
            raise ValueError("Invalid storage key.")

        if not key.endswith((".jpg", ".png", ".webp")):
            raise ValueError("Invalid storage key.")

        destination = (self.storage_dir / key).resolve()

        if destination.parent != self.storage_dir.resolve():
            raise ValueError("Invalid storage path.")

        destination.unlink(missing_ok=True)
