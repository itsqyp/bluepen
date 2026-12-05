from datetime import datetime, timedelta, timezone
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.ai.context_builder import build_task_context
from app.ai.gemini_client import (
    AIConfigurationError,
    AIServiceError,
    generate_response,
)
from app.ai.prompts import (
    build_briefing_prompt,
    build_chat_prompt,
    build_suggestions_prompt,
    get_system_instruction,
)
from app.models.user import User
from app.services.exceptions import ResourceNotFoundError


# Daily briefing cache duration.
BRIEFING_CACHE_DURATION = timedelta(hours=24)


def _generate_ai_response(prompt: str) -> str:
    """
    Generate an AI response and validate the returned content.

    Raises:
        AIConfigurationError: Gemini configuration is missing.
        AIServiceError: Gemini fails or returns an empty response.
    """

    response = generate_response(
        prompt=prompt,
        system_instruction=get_system_instruction(),
    )

    if not isinstance(response, str) or not response.strip():
        raise AIServiceError(
            "The AI assistant returned an empty response."
        )

    return response.strip()


def _get_user_for_briefing(
    db: Session,
    user_id: UUID,
) -> User:
    """
    Retrieve and lock the user's row before checking the briefing cache.

    The row lock prevents concurrent requests for the same user
    from unnecessarily generating multiple briefings.
    """

    statement = (
        select(User)
        .where(User.id == user_id)
        .with_for_update()
    )

    user = db.scalar(statement)

    if user is None:
        raise ResourceNotFoundError("User not found.")

    return user


def _is_briefing_cache_valid(user: User) -> bool:
    """
    Check whether the user's cached briefing is still valid.
    """

    if not user.last_briefing_at or not user.last_briefing_content:
        return False

    now = datetime.now(timezone.utc)
    generated_at = user.last_briefing_at

    # Handle timestamps without timezone information.
    if generated_at.tzinfo is None:
        generated_at = generated_at.replace(tzinfo=timezone.utc)

    age = now - generated_at

    return timedelta(0) <= age < BRIEFING_CACHE_DURATION


def chat_with_assistant(
    db: Session,
    user_id: UUID,
    message: str,
) -> str:
    """
    Generate a conversational response using the user's task context.

    The assistant has read-only access to the supplied information.

    Args:
        db: Database session.
        user_id: Authenticated user's UUID.
        message: User's message.

    Returns:
        Generated assistant response.
    """

    if not message or not message.strip():
        raise ValueError("Message cannot be empty.")

    context = build_task_context(
        db=db,
        user_id=user_id,
    )

    prompt = build_chat_prompt(
        message=message.strip(),
        context=context,
    )

    return _generate_ai_response(prompt)


def generate_daily_briefing(
    db: Session,
    user_id: UUID,
    force_refresh: bool = False,
) -> str:
    """
    Generate or retrieve the user's daily productivity briefing.

    The generated briefing is cached in the User model for 24 hours.

    Args:
        db: Database session.
        user_id: Authenticated user's UUID.
        force_refresh: Generate a new briefing even if a valid
                       cached briefing exists.

    Returns:
        Cached or newly generated briefing.

    Note:
        This function does not commit the database transaction.
        The API route must commit after calling it.
    """

    user = _get_user_for_briefing(
        db=db,
        user_id=user_id,
    )

    # Return the existing briefing if the cache is still valid.
    if not force_refresh and _is_briefing_cache_valid(user):
        return user.last_briefing_content.strip()

    context = build_task_context(
        db=db,
        user_id=user_id,
    )

    prompt = build_briefing_prompt(context)

    briefing = _generate_ai_response(prompt)

    # Update the cache only after successful generation.
    user.last_briefing_content = briefing
    user.last_briefing_at = datetime.now(timezone.utc)

    db.flush()

    return briefing


def generate_productivity_suggestions(
    db: Session,
    user_id: UUID,
) -> str:
    """
    Generate personalized productivity suggestions.

    Suggestions are based on the user's current task information.

    Args:
        db: Database session.
        user_id: Authenticated user's UUID.

    Returns:
        Generated productivity suggestions.
    """

    context = build_task_context(
        db=db,
        user_id=user_id,
    )

    prompt = build_suggestions_prompt(context)

    return _generate_ai_response(prompt)