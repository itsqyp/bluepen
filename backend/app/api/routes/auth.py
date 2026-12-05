import logging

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

from app.schemas.password_reset import (
    ForgotPasswordRequest,
    ForgotPasswordResponse,
    ResetPasswordRequest,
    ResetPasswordResponse,
)

from app.services.auth_service import (
    authenticate_user,
    register_user,
    create_password_reset_token,
    revoke_password_reset_token,
    reset_password,
    PasswordResetError,
)

from app.services.email_service import (
    send_password_reset_email,
    EmailDeliveryError,
)

from app.services.exceptions import (
    AuthenticationError,
    DuplicateResourceError,
)


router = APIRouter()

logger = logging.getLogger(__name__)


# ---------------------------------------------------------
# Registration
# ---------------------------------------------------------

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


# ---------------------------------------------------------
# Login
# ---------------------------------------------------------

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
        subject=str(user.id)
    )

    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
    )


# ---------------------------------------------------------
# Logout
# ---------------------------------------------------------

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
    return Response(
        status_code=status.HTTP_204_NO_CONTENT
    )


# ---------------------------------------------------------
# Current User
# ---------------------------------------------------------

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


# ---------------------------------------------------------
# Forgot Password
# ---------------------------------------------------------

@router.post(
    "/forgot-password",
    response_model=ForgotPasswordResponse,
    status_code=status.HTTP_200_OK,
)
def forgot_password(
    request: ForgotPasswordRequest,
    db: Session = Depends(get_db),
):
    """
    Request a password-reset email.

    Always returns the same response regardless of whether
    the email exists or is currently under cooldown.
    """

    generic_message = (
        "If an account with that email exists, "
        "a password-reset link will be sent."
    )

    try:
        result = create_password_reset_token(
            db=db,
            email=str(request.email),
        )

        # Unknown email or cooldown protection.
        if result is None:
            db.commit()

            return ForgotPasswordResponse(
                message=generic_message
            )

        user, raw_token = result

        # Commit the token before attempting email delivery.
        db.commit()

        try:
            send_password_reset_email(
                recipient=user.email,
                token=raw_token,
            )

        except EmailDeliveryError:
            logger.exception(
                "Password-reset email delivery failed."
            )

            # Revoke the token because the email was not delivered.
            try:
                revoke_password_reset_token(
                    db=db,
                    token=raw_token,
                )

                db.commit()

            except Exception:
                db.rollback()

                logger.exception(
                    "Failed to revoke an undelivered password-reset token."
                )

        return ForgotPasswordResponse(
            message=generic_message
        )

    except Exception:
        db.rollback()

        logger.exception(
            "Password-reset request could not be processed."
        )

        # Do not expose account existence or internal errors.
        return ForgotPasswordResponse(
            message=generic_message
        )


# ---------------------------------------------------------
# Reset Password
# ---------------------------------------------------------

@router.post(
    "/reset-password",
    response_model=ResetPasswordResponse,
    status_code=status.HTTP_200_OK,
)
def reset_password_endpoint(
    request: ResetPasswordRequest,
    db: Session = Depends(get_db),
):
    """
    Reset a user's password using a valid password-reset token.
    """

    try:
        reset_password(
            db=db,
            token=request.token,
            new_password=request.new_password,
        )

        db.commit()

        return ResetPasswordResponse(
            message="Your password has been reset successfully."
        )

    except PasswordResetError:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired password-reset link.",
        )

    except Exception:
        db.rollback()
        raise