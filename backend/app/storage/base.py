from abc import ABC, abstractmethod
from dataclasses import dataclass


@dataclass(frozen=True)
class StoredObject:
    key: str
    url: str


class StorageBackend(ABC):
    """
    Abstract interface for storage providers.
    """

    @abstractmethod
    def save(
        self,
        content: bytes,
        extension: str,
    ) -> StoredObject:
        """Store content and return its storage reference."""
        raise NotImplementedError

    @abstractmethod
    def read(self, key: str) -> bytes:
        """Read an object and return its contents."""
        raise NotImplementedError

    @abstractmethod
    def delete(self, key: str) -> None:
        """Delete an object using its storage key."""
        raise NotImplementedError