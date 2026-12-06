import uuid

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.models.file import File
from app.models.folder import Folder
from app.models.user import User
from app.services.exceptions import (
    InvalidOperationError,
    ResourceNotFoundError,
)
import hashlib
from pathlib import PurePath

from app.storage.file_storage import get_file_storage
from app.core.config import settings

def _lock_user(db: Session, user_id: uuid.UUID) -> None:
    """Lock and validate the file owner's user row."""

    user = db.execute(
        select(User.id)
        .where(User.id == user_id)
        .with_for_update()
    ).scalar_one_or_none()

    if user is None:
        raise ResourceNotFoundError("User not found.")


def _get_owned_file(
    db: Session,
    file_id: uuid.UUID,
    user_id: uuid.UUID,
    lock: bool = False,
) -> File:
    """Retrieve a file belonging to a specific user."""

    query = select(File).where(
        File.id == file_id,
        File.user_id == user_id,
    )

    if lock:
        query = query.with_for_update()

    file = db.execute(query).scalar_one_or_none()

    if file is None:
        raise ResourceNotFoundError("File not found.")

    return file


def _validate_destination_folder(
    db: Session,
    folder_id: uuid.UUID | None,
    user_id: uuid.UUID,
) -> None:
    """Ensure the destination folder belongs to the file owner."""

    if folder_id is None:
        return

    folder = db.execute(
        select(Folder.id)
        .where(
            Folder.id == folder_id,
            Folder.user_id == user_id,
        )
        .with_for_update()
    ).scalar_one_or_none()

    if folder is None:
        raise ResourceNotFoundError("Destination folder not found.")


def register_file(
    db: Session,
    user_id: uuid.UUID,
    original_filename: str,
    storage_key: str,
    storage_provider: str,
    mime_type: str,
    file_size_bytes: int,
    folder_id: uuid.UUID | None = None,
    checksum_sha256: str | None = None,
) -> File:
    """
    Register uploaded file metadata.

    The physical file must already have been stored successfully
    before calling this function.
    """

    _lock_user(db, user_id)

    if not original_filename.strip():
        raise InvalidOperationError(
            "Original filename cannot be empty."
        )

    if len(original_filename) > 255:
        raise InvalidOperationError(
            "Original filename cannot exceed 255 characters."
        )

    if not storage_key.strip():
        raise InvalidOperationError(
            "Storage key cannot be empty."
        )

    if len(storage_key) > 1024:
        raise InvalidOperationError(
            "Storage key cannot exceed 1024 characters."
        )

    if not storage_provider.strip():
        raise InvalidOperationError(
            "Storage provider cannot be empty."
        )

    if len(storage_provider) > 30:
        raise InvalidOperationError(
            "Storage provider cannot exceed 30 characters."
        )

    if not mime_type.strip():
        raise InvalidOperationError(
            "MIME type cannot be empty."
        )

    if len(mime_type) > 255:
        raise InvalidOperationError(
            "MIME type cannot exceed 255 characters."
        )

    if file_size_bytes < 0:
        raise InvalidOperationError(
            "File size cannot be negative."
        )

    if checksum_sha256 is not None:
        if len(checksum_sha256) != 64:
            raise InvalidOperationError(
                "SHA-256 checksum must contain 64 characters."
            )

    _validate_destination_folder(
        db=db,
        folder_id=folder_id,
        user_id=user_id,
    )

    file = File(
        user_id=user_id,
        folder_id=folder_id,
        original_filename=original_filename.strip(),
        storage_key=storage_key.strip(),
        storage_provider=storage_provider.strip(),
        mime_type=mime_type.strip(),
        file_size_bytes=file_size_bytes,
        checksum_sha256=checksum_sha256,
    )

    db.add(file)
    db.flush()

    return file


def move_file(
    db: Session,
    user_id: uuid.UUID,
    file_id: uuid.UUID,
    new_folder_id: uuid.UUID | None,
) -> File:
    """Move a file to another folder or the user's root directory."""

    _lock_user(db, user_id)

    file = _get_owned_file(
        db=db,
        file_id=file_id,
        user_id=user_id,
        lock=True,
    )

    _validate_destination_folder(
        db=db,
        folder_id=new_folder_id,
        user_id=user_id,
    )

    file.folder_id = new_folder_id

    db.flush()

    return file


def delete_file(
    db: Session,
    user_id: uuid.UUID,
    file_id: uuid.UUID,
) -> tuple[str, str]:
    """
    Delete file metadata and return its storage information.

    Physical storage deletion must be handled separately.
    """

    _lock_user(db, user_id)

    file = _get_owned_file(
        db=db,
        file_id=file_id,
        user_id=user_id,
        lock=True,
    )

    storage_provider = file.storage_provider
    storage_key = file.storage_key

    db.execute(
        delete(File).where(
            File.id == file_id,
            File.user_id == user_id,
        )
    )

    db.flush()

    return storage_provider, storage_key


def list_files(
    db: Session,
    user_id: uuid.UUID,
    folder_id: uuid.UUID | None = None,
    include_all: bool = False,
) -> list[File]:
    """
    List files belonging to a user.

    By default, returns files in the root directory.
    Set include_all=True to return files from all folders.
    """

    statement = select(File).where(
        File.user_id == user_id,
    )

    if not include_all:
        statement = statement.where(
            File.folder_id == folder_id,
        )

    statement = statement.order_by(File.created_at.desc())

    return list(db.scalars(statement).all())


def get_file(
    db: Session,
    user_id: uuid.UUID,
    file_id: uuid.UUID,
) -> File:
    """
    Retrieve file metadata belonging to a specific user.
    """

    return _get_owned_file(
        db=db,
        file_id=file_id,
        user_id=user_id,
    )


def save_file_content(
    content: bytes,
    original_filename: str,
) -> tuple[str, str, int, str]:
    """
    Save physical file content.

    Returns:
        storage_key
        storage_provider
        file_size_bytes
        checksum_sha256
    """

    if not isinstance(content, bytes):
        raise InvalidOperationError("File content must be bytes.")

    file_size = len(content)

    if file_size == 0:
        raise InvalidOperationError("Empty files cannot be uploaded.")

    if file_size > settings.FILE_STORAGE_MAX_SIZE_BYTES:
        raise InvalidOperationError("File exceeds the maximum upload size.")

    filename = PurePath(
        original_filename.replace("\\", "/")
    ).name.strip()

    if not filename or filename in {".", ".."}:
        raise InvalidOperationError("Invalid filename.")

    extension = PurePath(filename).suffix.lower()

    if len(filename) > 255:
        raise InvalidOperationError("Filename cannot exceed 255 characters.")

    storage = get_file_storage()

    try:
        stored_object = storage.save(
            content=content,
            extension=extension,
        )
    except (OSError, ValueError, TypeError) as exc:
        raise InvalidOperationError(
            f"File could not be stored: {exc}"
        ) from exc

    checksum = hashlib.sha256(content).hexdigest()

    return (
        stored_object.key,
        storage.PROVIDER_NAME,
        file_size,
        checksum,
    )


def register_uploaded_file(
    db: Session,
    user_id: uuid.UUID,
    content: bytes,
    original_filename: str,
    mime_type: str,
    folder_id: uuid.UUID | None = None,
) -> File:
    """
    Store physical content and register its database metadata.

    If metadata registration fails before the transaction commits,
    the newly stored physical file is removed.

    The API layer remains responsible for committing the transaction.
    """

    storage_key, provider, file_size, checksum = save_file_content(
        content=content,
        original_filename=original_filename,
    )

    try:
        file = register_file(
            db=db,
            user_id=user_id,
            original_filename=PurePath(
                original_filename.replace("\\", "/")
            ).name.strip(),
            storage_key=storage_key,
            storage_provider=provider,
            mime_type=mime_type,
            file_size_bytes=file_size,
            folder_id=folder_id,
            checksum_sha256=checksum,
        )

        return file

    except Exception:
        get_file_storage().delete(storage_key)
        raise


def get_file_content(file: File) -> bytes:
    """
    Retrieve stored file content from the configured provider.

    Supports local filesystem storage and Supabase Storage.
    """

    provider = settings.STORAGE_PROVIDER.lower()

    if file.storage_provider != provider:
        raise InvalidOperationError(
            "The file's storage provider does not match the configured provider."
        )

    storage = get_file_storage()

    try:
        if provider == "local":
            with storage.open(file.storage_key) as stored_file:
                return stored_file.read()

        if provider == "supabase":
            return storage.download(file.storage_key)

        raise InvalidOperationError(
            "Unsupported storage provider."
        )

    except FileNotFoundError as exc:
        raise ResourceNotFoundError(
            "Stored file not found."
        ) from exc

    except (OSError, ValueError) as exc:
        raise InvalidOperationError(
            "Could not retrieve the stored file."
        ) from exc