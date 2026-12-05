from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.ai.gemini_client import (
    AIConfigurationError,
    AIServiceError,
)
from app.api.deps import get_current_active_user
from app.db.database import get_db
from app.models.user import User
from app.schemas.assistant import (
    AssistantBriefingResponse,
    AssistantChatRequest,
    AssistantChatResponse,
    AssistantSuggestionsResponse,
)
from app.services.assistant_service import (
    chat_with_assistant,
    generate_daily_briefing,
    generate_productivity_suggestions,
)


router = APIRouter()


def _handle_ai_exception(
    db: Session,
    exc: Exception,
) -> None:
    """
    Convert AI service exceptions into appropriate HTTP responses.
    """

    db.rollback()

    if isinstance(exc, AIConfigurationError):
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="The AI assistant is not configured.",
        ) from exc

    if isinstance(exc, AIServiceError):
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="The AI assistant is temporarily unavailable.",
        ) from exc

    raise exc


@router.post(
    "/chat",
    response_model=AssistantChatResponse,
    status_code=status.HTTP_200_OK,
)
def chat(
    request: AssistantChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Send a message to BluePen Cat.
    """

    try:
        response = chat_with_assistant(
            db=db,
            user_id=current_user.id,
            message=request.message,
        )

        return AssistantChatResponse(
            response=response,
        )

    except (AIConfigurationError, AIServiceError) as exc:
        _handle_ai_exception(db, exc)

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(exc),
        ) from exc

    except Exception:
        db.rollback()
        raise


@router.get(
    "/briefing",
    response_model=AssistantBriefingResponse,
)
def get_daily_briefing(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Retrieve the user's daily briefing.

    Returns the cached briefing when it is still valid.
    Otherwise, generates and stores a new briefing.
    """

    try:
        cached = (
            current_user.last_briefing_at is not None
            and current_user.last_briefing_content is not None
        )

        briefing = generate_daily_briefing(
            db=db,
            user_id=current_user.id,
        )

        # The service updates the cache only when a new
        # briefing has been generated.
        db.commit()

        return AssistantBriefingResponse(
            briefing=briefing,
            cached=cached,
        )

    except (AIConfigurationError, AIServiceError) as exc:
        _handle_ai_exception(db, exc)

    except Exception:
        db.rollback()
        raise


@router.post(
    "/briefing/refresh",
    response_model=AssistantBriefingResponse,
)
def refresh_daily_briefing(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Force generation of a fresh daily briefing.
    """

    try:
        briefing = generate_daily_briefing(
            db=db,
            user_id=current_user.id,
            force_refresh=True,
        )

        db.commit()

        return AssistantBriefingResponse(
            briefing=briefing,
            cached=False,
        )

    except (AIConfigurationError, AIServiceError) as exc:
        _handle_ai_exception(db, exc)

    except Exception:
        db.rollback()
        raise


@router.get(
    "/suggestions",
    response_model=AssistantSuggestionsResponse,
)
def get_productivity_suggestions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Generate personalized productivity suggestions.
    """

    try:
        suggestions = generate_productivity_suggestions(
            db=db,
            user_id=current_user.id,
        )

        return AssistantSuggestionsResponse(
            suggestions=suggestions,
        )

    except (AIConfigurationError, AIServiceError) as exc:
        _handle_ai_exception(db, exc)

    except Exception:
        db.rollback()
        raise