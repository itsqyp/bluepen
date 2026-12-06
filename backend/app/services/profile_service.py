from io import BytesIO

from PIL import Image, UnidentifiedImageError

from app.storage import get_profile_picture_storage

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.security import hash_password, verify_password
from app.models.user import User

from app.services.exceptions import (
    AuthenticationError,
    DuplicateResourceError,
    InvalidOperationError,
    ResourceNotFoundError,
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



def validate_profile_picture(content: bytes) -> str:
    """
    Validate an uploaded image and return its normalized extension.
    """

    if not content:
        raise InvalidOperationError("The uploaded image is empty.")

    allowed_formats = {
        "JPEG": ".jpg",
        "PNG": ".png",
        "WEBP": ".webp",
    }

    try:
        with Image.open(BytesIO(content)) as image:
            image.verify()

        with Image.open(BytesIO(content)) as image:
            if image.width > 6000 or image.height > 6000:
                raise InvalidOperationError(
                    "Image dimensions cannot exceed 6000 x 6000 pixels."
                )

            image_format = image.format

    except (UnidentifiedImageError, OSError, Image.DecompressionBombError):
        raise InvalidOperationError(
            "Uploaded file is not a valid image."
        )

    if image_format not in allowed_formats:
        raise InvalidOperationError(
            "Only JPEG, PNG, and WebP images are supported."
        )

    return allowed_formats[image_format]


def upload_profile_picture(
    db: Session,
    user: User,
    content: bytes,
) -> tuple[str | None, str | None]:
    """
    Store a new profile picture and update the user's profile.

    Returns the previous storage key and the new storage key.

    The caller must commit the database transaction.
    """

    extension = validate_profile_picture(content)

    storage = get_profile_picture_storage()

    stored_object = storage.save(
        content=content,
        extension=extension,
    )

    previous_key = user.profile_picture_key

    user.profile_picture_key = stored_object.key
    user.profile_picture_url = "/api/v1/profile/picture"

    try:
        db.flush()
    except Exception:
        storage.delete(stored_object.key)
        raise

    return previous_key, stored_object.key


def remove_profile_picture(
    db: Session,
    user: User,
) -> str | None:
    """
    Remove the profile-picture reference from the user's database record.

    Returns the previous storage key for deletion after commit.
    """

    previous_key = user.profile_picture_key

    user.profile_picture_key = None
    user.profile_picture_url = None

    db.flush()

    return previous_key


def delete_stored_profile_picture(key: str | None) -> None:
    """
    Delete a stored profile picture using its provider-independent key.
    """

    if key is None:
        return

    storage = get_profile_picture_storage()
    storage.delete(key)



def get_profile_picture_content(user: User) -> tuple[bytes, str]:
    """
    Retrieve the authenticated user's profile picture.

    Returns the image bytes and MIME type.
    """

    if not user.profile_picture_key:
        raise ResourceNotFoundError(
            "Profile picture not found."
        )

    storage = get_profile_picture_storage()

    try:
        content = storage.read(user.profile_picture_key)

    except FileNotFoundError as exc:
        raise ResourceNotFoundError(
            "Profile picture not found."
        ) from exc

    except (OSError, ValueError) as exc:
        raise InvalidOperationError(
            "Could not retrieve the profile picture."
        ) from exc

    except Exception as exc:
        raise InvalidOperationError(
            "Could not retrieve the profile picture."
        ) from exc

    extension = user.profile_picture_key.rsplit(".", 1)[-1].lower()

    mime_types = {
        "jpg": "image/jpeg",
        "jpeg": "image/jpeg",
        "png": "image/png",
        "webp": "image/webp",
    }

    media_type = mime_types.get(extension)

    if not media_type:
        raise InvalidOperationError(
            "Unsupported profile picture format."
        )

    return content, media_type    