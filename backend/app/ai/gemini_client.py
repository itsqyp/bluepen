from functools import lru_cache

from google import genai
from google.genai import types

from app.core.config import settings

import logging
class AIConfigurationError(Exception):
    """Raised when AI configuration is missing or invalid."""


class AIServiceError(Exception):
    """Raised when the AI provider fails to generate a response."""


@lru_cache(maxsize=1)
def get_gemini_client() -> genai.Client:
    """
    Create and cache a Gemini client.

    The API key is read exclusively from backend configuration.
    """

    if not settings.GEMINI_API_KEY:
        raise AIConfigurationError(
            "Gemini API key is not configured."
        )

    return genai.Client(
        api_key=settings.GEMINI_API_KEY,
    )

logger = logging.getLogger(__name__)
def generate_response(
    prompt: str,
    system_instruction: str,
    temperature: float = 0.7,
    max_output_tokens: int = 1024,
) -> str:
    """
    Generate a response using the configured Gemini model.
    """

    if not prompt.strip():
        raise ValueError("Prompt cannot be empty.")

    try:
        client = get_gemini_client()

        response = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=system_instruction,
                temperature=temperature,
                max_output_tokens=max_output_tokens,
            ),
        )

        text = response.text

        if not text or not text.strip():
            raise AIServiceError(
                "Gemini returned an empty response."
            )

        return text.strip()

    except (AIConfigurationError, AIServiceError):
        raise

    except Exception as exc:
     logger.exception("Gemini API request failed.")

    raise AIServiceError(
        "Unable to generate an AI response."
    ) from exc