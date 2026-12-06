import uuid
from functools import lru_cache

from supabase import Client, create_client

from app.core.config import settings
from app.storage.base import StorageBackend, StoredObject


@lru_cache(maxsize=1)
def get_supabase_client() -> Client:
    """
    Create and cache the Supabase client.
    """

    if not settings.SUPABASE_URL:
        raise RuntimeError("SUPABASE_URL is not configured.")

    if not settings.SUPABASE_SERVICE_ROLE_KEY:
        raise RuntimeError(
            "SUPABASE_SERVICE_ROLE_KEY is not configured."
        )

    return create_client(
        settings.SUPABASE_URL,
        settings.SUPABASE_SERVICE_ROLE_KEY,
    )


class SupabaseStorage(StorageBackend):
    """
    Supabase Storage implementation.

    Supports private buckets and stores objects using
    randomly generated storage keys.
    """

    PROVIDER_NAME = "supabase"

    def __init__(self, bucket_name: str) -> None:
        if not bucket_name:
            raise ValueError("A storage bucket name is required.")

        self.client = get_supabase_client()
        self.bucket_name = bucket_name
        self.bucket = self.client.storage.from_(bucket_name)


    def read(self, key: str) -> bytes:
        """
        Read an object from Supabase Storage.
        """

        self._validate_key(key)

        return self.bucket.download(key)
    def save(
        self,
        content: bytes,
        extension: str,
    ) -> StoredObject:
        """
        Upload content to the configured Supabase bucket.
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

        self.bucket.upload(
            path=key,
            file=content,
            file_options={
                "upsert": "false",
            },
        )

        return StoredObject(
            key=key,
            url="",
        )

    def download(self, key: str) -> bytes:
        """
        Download an object from Supabase Storage.
        """

        self._validate_key(key)

        return self.bucket.download(key)

    def delete(self, key: str) -> None:
        """
        Delete an object from Supabase Storage.
        """

        self._validate_key(key)

        self.bucket.remove([key])

    @staticmethod
    def _validate_key(key: str) -> None:
        """
        Validate generated storage keys.
        """

        from pathlib import Path

        if not key or Path(key).name != key:
            raise ValueError("Invalid storage key.")

        if "/" in key or "\\" in key:
            raise ValueError("Invalid storage key.")