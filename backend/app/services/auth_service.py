import hashlib
import secrets

from datetime import datetime, timedelta, timezone

from sqlalchemy import func, or_, select, update
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import hash_password, verify_password

from app.models.user import User
from app.models.password_reset_token import PasswordResetToken

from app.services.exceptions import (
    AuthenticationError,
    DuplicateResourceError,
)


class PasswordResetError(Exception):
    """Raised when a password-reset token is invalid or expired."""


# ---------------------------------------------------------
# Registration
# ---------------------------------------------------------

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


# ---------------------------------------------------------
# Authentication
# ---------------------------------------------------------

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
        raise AuthenticationError(
            "Invalid username/email or password."
        )

    if not verify_password(password, user.hashed_password):
        raise AuthenticationError(
            "Invalid username/email or password."
        )

    if not user.is_active:
        raise AuthenticationError(
            "This account is inactive."
        )

    return user


# ---------------------------------------------------------
# Password Reset - Token Utilities
# ---------------------------------------------------------

def _hash_reset_token(token: str) -> str:
    """
    Hash a password-reset token using SHA-256.

    Only the hash is stored in the database.
    """
    return hashlib.sha256(
        token.encode("utf-8")
    ).hexdigest()


def _get_utc_now() -> datetime:
    """
    Return the current timezone-aware UTC datetime.
    """
    return datetime.now(timezone.utc)


# ---------------------------------------------------------
# Password Reset - Request
# ---------------------------------------------------------

def create_password_reset_token(
    db: Session,
    email: str,
) -> tuple[User, str] | None:
    """
    Generate a password-reset token for an existing user.

    Returns:
        (user, raw_token) when a token is created.

        None when the email does not exist or the cooldown
        period has not elapsed.

    The caller is responsible for committing the transaction.
    """

    email = email.strip().lower()

    user = db.execute(
        select(User).where(
            func.lower(User.email) == email
        )
    ).scalar_one_or_none()

    if user is None:
        return None

    now = _get_utc_now()

    # Find the most recently created reset token.
    latest_token_created_at = db.execute(
        select(
            func.max(PasswordResetToken.created_at)
        ).where(
            PasswordResetToken.user_id == user.id
        )
    ).scalar_one()

    # Enforce cooldown between reset requests.
    if latest_token_created_at is not None:

        # PostgreSQL returns timezone-aware datetimes for
        # timezone-aware columns. Handle naive values safely.
        if latest_token_created_at.tzinfo is None:
            latest_token_created_at = (
                latest_token_created_at.replace(
                    tzinfo=timezone.utc
                )
            )

        elapsed = now - latest_token_created_at

        cooldown = timedelta(
            seconds=settings.PASSWORD_RESET_COOLDOWN_SECONDS
        )

        if elapsed < cooldown:
            return None

    # Invalidate all previously unused reset tokens.
    db.execute(
        update(PasswordResetToken)
        .where(
            PasswordResetToken.user_id == user.id,
            PasswordResetToken.used_at.is_(None),
        )
        .values(used_at=now)
    )

    # Generate a cryptographically secure random token.
    raw_token = secrets.token_urlsafe(32)

    # Store only its SHA-256 hash.
    token_hash = _hash_reset_token(raw_token)

    expires_at = now + timedelta(
        minutes=settings.PASSWORD_RESET_TOKEN_EXPIRE_MINUTES
    )

    reset_token = PasswordResetToken(
        user_id=user.id,
        token_hash=token_hash,
        expires_at=expires_at,
    )

    db.add(reset_token)
    db.flush()

    return user, raw_token


# ---------------------------------------------------------
# Password Reset - Revoke Token
# ---------------------------------------------------------

def revoke_password_reset_token(
    db: Session,
    token: str,
) -> None:
    """
    Revoke a password-reset token.

    Useful when email delivery fails after the token
    has already been committed.
    """
    token_hash = _hash_reset_token(token)

    reset_token = db.execute(
        select(PasswordResetToken).where(
            PasswordResetToken.token_hash == token_hash
        )
    ).scalar_one_or_none()

    if reset_token is not None and reset_token.used_at is None:
        reset_token.used_at = _get_utc_now()

    db.flush()


# ---------------------------------------------------------
# Password Reset - Complete
# ---------------------------------------------------------

def reset_password(
    db: Session,
    token: str,
    new_password: str,
) -> None:
    """
    Validate a password-reset token and update the user's password.

    The caller is responsible for committing the transaction.

    Raises:
        PasswordResetError if the token is invalid, expired,
        already used, or its associated account is unavailable.
    """

    token_hash = _hash_reset_token(token)

    # Lock the token row to prevent simultaneous reuse.
    reset_token = db.execute(
        select(PasswordResetToken)
        .where(
            PasswordResetToken.token_hash == token_hash
        )
        .with_for_update()
    ).scalar_one_or_none()

    if reset_token is None:
        raise PasswordResetError(
            "Invalid or expired password-reset link."
        )

    now = _get_utc_now()

    if reset_token.used_at is not None:
        raise PasswordResetError(
            "Invalid or expired password-reset link."
        )

    expires_at = reset_token.expires_at

    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(
            tzinfo=timezone.utc
        )

    if expires_at <= now:
        raise PasswordResetError(
            "Invalid or expired password-reset link."
        )

    # Lock the associated user row.
    user = db.execute(
        select(User)
        .where(User.id == reset_token.user_id)
        .with_for_update()
    ).scalar_one_or_none()

    if user is None or not user.is_active:
        raise PasswordResetError(
            "Invalid or expired password-reset link."
        )

    # Update the user's password.
    user.hashed_password = hash_password(new_password)

    # Mark the current token as used.
    reset_token.used_at = now

    # Invalidate every other outstanding reset token.
    db.execute(
        update(PasswordResetToken)
        .where(
            PasswordResetToken.user_id == user.id,
            PasswordResetToken.id != reset_token.id,
            PasswordResetToken.used_at.is_(None),
        )
        .values(used_at=now)
    )

    db.flush()