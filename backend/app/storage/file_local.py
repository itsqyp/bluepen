import uuid
from pathlib import Path

from app.core.config import settings
from app.storage.base import StorageBackend, StoredObject


class FileLocalStorage(StorageBackend):
    """
    Local filesystem implementation for general user uploads.

    Unlike profile-picture storage, these files are not exposed
    through a public static URL. They are served through
    authenticated download endpoints.
    """

    PROVIDER_NAME = "local"

    def __init__(self) -> None:
        self.storage_dir = settings.FILE_STORAGE_DIR.resolve()
        self.storage_dir.mkdir(parents=True, exist_ok=True)


    def read(self, key: str) -> bytes:
        """
        Read a stored file and return its contents.
        """

        with self.open(key) as stored_file:
            return stored_file.read()    

    def save(
        self,
        content: bytes,
        extension: str,
    ) -> StoredObject:
        """
        Save file contents using a randomly generated storage key.
        """

        if not isinstance(content, bytes):
            raise TypeError("File content must be bytes.")

        if not content:
            raise ValueError("Cannot store an empty file.")

        if not extension.startswith("."):
            raise ValueError("Invalid file extension.")

        if len(extension) > 20:
            raise ValueError("File extension is too long.")

        if not extension[1:].isalnum():
            raise ValueError("Invalid file extension.")

        key = f"{uuid.uuid4().hex}{extension.lower()}"

        destination = self.storage_dir / key

        with destination.open("xb") as file:
            file.write(content)

        return StoredObject(
            key=key,
            url="",
        )

    def get_path(self, key: str) -> Path:
        """
        Resolve a storage key to a safe filesystem path.

        Only generated storage keys are accepted.
        """

        if not key or Path(key).name != key:
            raise ValueError("Invalid storage key.")

        if "/" in key or "\\" in key:
            raise ValueError("Invalid storage key.")

        destination = (self.storage_dir / key).resolve()

        if destination.parent != self.storage_dir:
            raise ValueError("Invalid storage path.")

        return destination

    def delete(self, key: str) -> None:
        """
        Delete a stored file using its storage key.
        """

        destination = self.get_path(key)
        destination.unlink(missing_ok=True)

    def open(self, key: str):
        """
        Open a stored file in binary read mode.
        """

        destination = self.get_path(key)

        if not destination.is_file():
            raise FileNotFoundError("Stored file not found.")

        return destination.open("rb")