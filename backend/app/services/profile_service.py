from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.security import hash_password, verify_password
from app.models.user import User

from app.services.exceptions import (
    AuthenticationError,
    DuplicateResourceError,
    InvalidOperationError,
)


def update_username(
    db: Session,
    user: User,
    new_username: str,
) -> User:
    """
    Update the authenticated user's username.

    The caller is responsible for committing the transaction.
    """

    new_username = new_username.strip().lower()

    if user.username == new_username:
        return user

    existing_user = db.execute(
        select(User.id).where(
            func.lower(User.username) == new_username,
            User.id != user.id,
        )
    ).scalar_one_or_none()

    if existing_user is not None:
        raise DuplicateResourceError(
            "This username is already taken."
        )

    user.username = new_username

    db.flush()

    return user


def change_password(
    db: Session,
    user: User,
    current_password: str,
    new_password: str,
) -> None:
    """
    Change the authenticated user's password.

    The caller is responsible for committing the transaction.
    """

    if not verify_password(
        current_password,
        user.hashed_password,
    ):
        raise AuthenticationError(
            "Current password is incorrect."
        )

    if verify_password(
        new_password,
        user.hashed_password,
    ):
        raise InvalidOperationError(
            "New password must be different from the current password."
        )

    user.hashed_password = hash_password(new_password)

    db.flush()
