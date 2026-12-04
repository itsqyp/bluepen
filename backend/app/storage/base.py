
from abc import ABC, abstractmethod
from dataclasses import dataclass


@dataclass(frozen=True)
class StoredObject:
    key: str
    url: str


class StorageBackend(ABC):
    """
    Abstract interface for file storage providers.
    """

    @abstractmethod
    def save(
        self,
        content: bytes,
        extension: str,
    ) -> StoredObject:
        """
        Store file contents and return the storage key and public URL.
        """
        raise NotImplementedError

    @abstractmethod
    def delete(self, key: str) -> None:
        """
        Delete an object using its storage key.
        """
        raise NotImplementedError
