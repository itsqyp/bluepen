from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.core.security import hash_password, verify_password
from app.models.user import User

from app.services.exceptions import (
    AuthenticationError,
    DuplicateResourceError,
)


def register_user(
    db: Session,
    username: str,
    email: str,
    password: str,
) -> User:
    """
    Register a new user.

    The caller is responsible for committing the transaction.
    """

    username = username.strip().lower()
    email = email.strip().lower()

    existing_user = db.execute(
        select(User.id).where(
            or_(
                func.lower(User.username) == username,
                func.lower(User.email) == email,
            )
        )
    ).scalar_one_or_none()

    if existing_user is not None:
        raise DuplicateResourceError(
            "Username or email is already registered."
        )

    user = User(
        username=username,
        email=email,
        hashed_password=hash_password(password),
    )

    db.add(user)
    db.flush()

    return user


def authenticate_user(
    db: Session,
    identifier: str,
    password: str,
) -> User:
    """
    Authenticate a user using their username or email.
    """

    identifier = identifier.strip().lower()

    user = db.execute(
        select(User).where(
            or_(
                func.lower(User.username) == identifier,
                func.lower(User.email) == identifier,
            )
        )
    ).scalar_one_or_none()

    if user is None:
        raise AuthenticationError("Invalid username/email or password.")

    if not verify_password(password, user.hashed_password):
        raise AuthenticationError("Invalid username/email or password.")

    if not user.is_active:
        raise AuthenticationError("This account is inactive.")

    return user