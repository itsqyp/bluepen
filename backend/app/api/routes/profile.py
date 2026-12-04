from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Response,
    status,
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
