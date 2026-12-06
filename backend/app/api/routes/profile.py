import logging

from app.core.config import settings
from app.services.profile_service import (
    delete_stored_profile_picture,
    get_profile_picture_content,
    remove_profile_picture,
    upload_profile_picture,
)

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Response,
    status,
    File,
    UploadFile
)

from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.api.deps import get_current_active_user
from app.db.database import get_db

from app.models.user import User

from app.schemas.user import (
    ChangePasswordRequest,
    ProfileResponse,
    ProfileUpdateRequest,
)

from app.services.exceptions import (
    AuthenticationError,
    DuplicateResourceError,
    InvalidOperationError,
)

from app.services.profile_service import (
    change_password,
    update_username,
)

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get(
    "/",
    response_model=ProfileResponse,
)
def get_profile(
    current_user: User = Depends(get_current_active_user),
):
    """
    Retrieve the authenticated user's profile.
    """

    return current_user


@router.get("/picture")
def get_profile_picture(
    current_user: User = Depends(get_current_active_user),
):
    """
    Retrieve the authenticated user's profile picture.
    """

    content, media_type = get_profile_picture_content(current_user)

    return Response(
        content=content,
        media_type=media_type,
        headers={
            "Cache-Control": "private, no-store",
            "X-Content-Type-Options": "nosniff",
        },
    )


@router.patch(
    "/",
    response_model=ProfileResponse,
)
def update_profile(
    request: ProfileUpdateRequest,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """
    Update the authenticated user's profile information.
    """

    try:
        updated_user = update_username(
            db=db,
            user=current_user,
            new_username=request.username,
        )

        db.commit()
        db.refresh(updated_user)

        return updated_user

    except DuplicateResourceError as exc:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(exc),
        )

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This username is already taken.",
        )

    except Exception:
        db.rollback()
        raise


@router.put(
    "/password",
    status_code=status.HTTP_204_NO_CONTENT,
)
def update_password(
    request: ChangePasswordRequest,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """
    Change the authenticated user's password.
    """

    try:
        change_password(
            db=db,
            user=current_user,
            current_password=request.current_password,
            new_password=request.new_password,
        )

        db.commit()

        return Response(
            status_code=status.HTTP_204_NO_CONTENT,
        )

    except AuthenticationError as exc:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )

    except InvalidOperationError as exc:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )

    except Exception:
        db.rollback()
        raise




@router.put(
    "/picture",
    response_model=ProfileResponse,
)
async def update_profile_picture(
    upload: UploadFile = File(...),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """
    Upload or replace the authenticated user's profile picture.
    """

    content = await upload.read(
        settings.PROFILE_PICTURE_MAX_SIZE_BYTES + 1
    )

    await upload.close()

    if len(content) > settings.PROFILE_PICTURE_MAX_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="Profile picture cannot exceed 5 MB.",
        )

    previous_key = None
    new_key = None

    try:
        previous_key, new_key = upload_profile_picture(
            db=db,
            user=current_user,
            content=content,
        )

        db.commit()
        db.refresh(current_user)

    except InvalidOperationError as exc:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )

    except Exception:
        db.rollback()

        if new_key is not None:
            try:
                delete_stored_profile_picture(new_key)
            except Exception:
                logger.exception(
                    "Failed to clean up an uncommitted profile picture."
                )

        raise

    if previous_key is not None:
        try:
            delete_stored_profile_picture(previous_key)
        except Exception:
            logger.exception(
                "Failed to delete the previous profile picture."
            )

    return current_user





@router.delete(
    "/picture",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_profile_picture(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """
    Remove the authenticated user's profile picture.
    """

    previous_key = None

    try:
        previous_key = remove_profile_picture(
            db=db,
            user=current_user,
        )

        db.commit()

    except Exception:
        db.rollback()
        raise

    if previous_key is not None:
        try:
            delete_stored_profile_picture(previous_key)
        except Exception:
            logger.exception(
                "Failed to delete the removed profile picture from storage."
            )

    return Response(
        status_code=status.HTTP_204_NO_CONTENT,
    )