import uuid

from uuid import UUID

from sqlalchemy import delete, exists, select, update
from sqlalchemy.orm import Session, aliased

from app.db.base import Base
from app.models.folder import Folder
from app.models.file import File
from app.models.user import User
from app.services.exceptions import (
    InvalidOperationError,
    ResourceNotFoundError,
)


def _lock_user(db: Session, user_id: uuid.UUID) -> None:
    """
    Lock the user's database row.

    All folder hierarchy modifications for the same user
    should acquire this lock first.

    This serializes concurrent hierarchy modifications.
    """

    user = db.execute(
        select(User.id)
        .where(User.id == user_id)
        .with_for_update()
    ).scalar_one_or_none()

    if user is None:
        raise ResourceNotFoundError("User not found.")


def _get_owned_folder(
    db: Session,
    folder_id: uuid.UUID,
    user_id: uuid.UUID,
    lock: bool = False,
) -> Folder:
    """Retrieve a folder belonging to a specific user."""

    query = select(Folder).where(
        Folder.id == folder_id,
        Folder.user_id == user_id,
    )

    if lock:
        query = query.with_for_update()

    folder = db.execute(query).scalar_one_or_none()

    if folder is None:
        raise ResourceNotFoundError("Folder not found.")

    return folder


def _validate_folder_name(name: str) -> str:
    """Validate and normalize a folder name."""

    if not isinstance(name, str):
        raise InvalidOperationError("Folder name must be a string.")

    name = name.strip()

    if not name:
        raise InvalidOperationError("Folder name cannot be empty.")

    if len(name) > 255:
        raise InvalidOperationError(
            "Folder name cannot exceed 255 characters."
        )

    if "/" in name or "\\" in name:
        raise InvalidOperationError(
            "Folder name cannot contain path separators."
        )

    if name in {".", ".."}:
        raise InvalidOperationError("Invalid folder name.")

    return name


def _validate_parent_folder(
    db: Session,
    parent_id: uuid.UUID | None,
    user_id: uuid.UUID,
) -> None:
    """Ensure the destination parent belongs to the user."""

    if parent_id is None:
        return

    _get_owned_folder(
        db=db,
        folder_id=parent_id,
        user_id=user_id,
        lock=True,
    )


def _get_folder_subtree(
    folder_id: uuid.UUID,
    user_id: uuid.UUID,
):
    """
    Build a recursive CTE containing a folder and all descendants.

    This query is executed by PostgreSQL rather than loading
    the entire folder hierarchy into Python.
    """

    subtree = (
        select(Folder.id.label("id"))
        .where(
            Folder.id == folder_id,
            Folder.user_id == user_id,
        )
        .cte("folder_subtree", recursive=True)
    )

    child = aliased(Folder)

    subtree = subtree.union_all(
        select(child.id)
        .join(
            subtree,
            child.parent_id == subtree.c.id,
        )
        .where(child.user_id == user_id)
    )

    return subtree


def create_folder(
    db: Session,
    user_id: uuid.UUID,
    name: str,
    parent_id: uuid.UUID | None = None,
) -> Folder:
    """Create a folder in the user's root or another folder."""

    _lock_user(db, user_id)

    name = _validate_folder_name(name)

    _validate_parent_folder(
        db=db,
        parent_id=parent_id,
        user_id=user_id,
    )

    folder = Folder(
        user_id=user_id,
        parent_id=parent_id,
        name=name,
    )

    db.add(folder)
    db.flush()

    return folder


def rename_folder(
    db: Session,
    user_id: uuid.UUID,
    folder_id: uuid.UUID,
    new_name: str,
) -> Folder:
    """Rename a folder owned by the user."""

    _lock_user(db, user_id)

    folder = _get_owned_folder(
        db=db,
        folder_id=folder_id,
        user_id=user_id,
        lock=True,
    )

    folder.name = _validate_folder_name(new_name)

    db.flush()

    return folder


def _would_create_cycle(
    db: Session,
    folder_id: uuid.UUID,
    new_parent_id: uuid.UUID,
    user_id: uuid.UUID,
) -> bool:
    """
    Determine whether moving a folder would create a cycle.

    A destination is invalid if it is the folder itself
    or any descendant of that folder.
    """

    subtree = _get_folder_subtree(
        folder_id=folder_id,
        user_id=user_id,
    )

    query = select(
        exists().where(
            subtree.c.id == new_parent_id,
        )
    )

    return bool(db.execute(query).scalar_one())


def move_folder(
    db: Session,
    user_id: uuid.UUID,
    folder_id: uuid.UUID,
    new_parent_id: uuid.UUID | None,
) -> Folder:
    """
    Move a folder to another parent or to the root directory.

    Prevents:
    - Moving another user's folder.
    - Moving into another user's folder.
    - Moving a folder into itself.
    - Moving a folder into its descendants.
    """

    _lock_user(db, user_id)

    folder = _get_owned_folder(
        db=db,
        folder_id=folder_id,
        user_id=user_id,
        lock=True,
    )

    if folder.parent_id == new_parent_id:
        return folder

    _validate_parent_folder(
        db=db,
        parent_id=new_parent_id,
        user_id=user_id,
    )

    if new_parent_id is not None:
        if _would_create_cycle(
            db=db,
            folder_id=folder_id,
            new_parent_id=new_parent_id,
            user_id=user_id,
        ):
            raise InvalidOperationError(
                "Cannot move a folder into itself or one of its descendants."
            )

    folder.parent_id = new_parent_id

    db.flush()

    return folder


def delete_folder(
    db: Session,
    user_id: uuid.UUID,
    folder_id: uuid.UUID,
) -> None:
    """
    Delete a folder and all its descendant folders.

    Files inside the deleted folder hierarchy are preserved
    and moved to the user's root directory.

    Physical file contents are not deleted here.
    """

    _lock_user(db, user_id)

    _get_owned_folder(
        db=db,
        folder_id=folder_id,
        user_id=user_id,
        lock=True,
    )

    subtree = _get_folder_subtree(
        folder_id=folder_id,
        user_id=user_id,
    )

    # Preserve files by moving their metadata to the root.
    db.execute(
        update(File)
        .where(
            File.user_id == user_id,
            File.folder_id.in_(
                select(subtree.c.id)
            ),
        )
        .values(folder_id=None)
        .execution_options(synchronize_session=False)
    )

    # Delete the selected folder.
    # PostgreSQL ON DELETE CASCADE removes descendant folders.
    db.execute(
        delete(Folder).where(
            Folder.id == folder_id,
            Folder.user_id == user_id,
        )
    )

    db.flush()


def list_folders(
    db: Session,
    user_id: UUID,
) -> list[Folder]:
    """
    Return all folders belonging to a user.

    Includes both root folders and nested folders.
    """

    statement = (
        select(Folder)
        .where(Folder.user_id == user_id)
        .order_by(Folder.parent_id, Folder.name)
    )

    return list(db.scalars(statement).all())


def get_folder(
    db: Session,
    user_id: UUID,
    folder_id: UUID,
) -> Folder:
    """
    Retrieve a folder belonging to a specific user.

    Folders owned by other users are treated as nonexistent.
    """

    statement = select(Folder).where(
        Folder.id == folder_id,
        Folder.user_id == user_id,
    )

    folder = db.scalar(statement)

    if folder is None:
        raise ResourceNotFoundError("Folder not found.")

    return folder    