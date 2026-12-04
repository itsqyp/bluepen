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
from app.core.security import create_access_token
from app.db.database import get_db

from app.models.user import User

from app.schemas.auth import (
    LoginRequest,
    RegisterRequest,
    RegisterResponse,
    TokenResponse,
    UserResponse,
)

from app.services.auth_service import (
    authenticate_user,
    register_user,
)

from app.services.exceptions import (
    AuthenticationError,
    DuplicateResourceError,
)


router = APIRouter()


@router.post(
    "/register",
    response_model=RegisterResponse,
    status_code=status.HTTP_201_CREATED,
)
def register(
    request: RegisterRequest,
    db: Session = Depends(get_db),
):
    """
    Register a new BluePen account.
    """

    try:
        user = register_user(
            db=db,
            username=request.username,
            email=str(request.email),
            password=request.password,
        )

        db.commit()
        db.refresh(user)

        return RegisterResponse(
            message="Account created successfully.",
            user=user,
        )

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
            detail="Username or email is already registered.",
        )

    except Exception:
        db.rollback()
        raise


@router.post(
    "/login",
    response_model=TokenResponse,
)
def login(
    request: LoginRequest,
    db: Session = Depends(get_db),
):
    """
    Authenticate a user and return an access token.
    """

    try:
        user = authenticate_user(
            db=db,
            identifier=request.identifier,
            password=request.password,
        )

    except AuthenticationError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(exc),
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token = create_access_token(
        subject=str(user.id),
    )

    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
    )


@router.post(
    "/logout",
    status_code=status.HTTP_204_NO_CONTENT,
)
def logout(
    current_user: User = Depends(get_current_active_user),
):
    """
    Logout the authenticated user.

    JWT access tokens are currently stateless.
    The client must discard its stored access token.
    """

    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get(
    "/me",
    response_model=UserResponse,
)
def get_me(
    current_user: User = Depends(get_current_active_user),
):
    """
    Return the currently authenticated user's information.
    """

    return current_user