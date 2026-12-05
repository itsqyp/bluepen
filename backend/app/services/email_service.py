import smtplib

from email.message import EmailMessage
from html import escape
from urllib.parse import urlencode

from app.core.config import settings


class EmailDeliveryError(Exception):
    """Raised when an email cannot be delivered."""


def build_password_reset_url(token: str) -> str:
    """
    Build the frontend password-reset URL containing the token.
    """
    base_url = settings.FRONTEND_BASE_URL.rstrip("/")

    query_string = urlencode({
        "token": token,
    })

    return f"{base_url}/reset-password?{query_string}"


def send_email(
    recipient: str,
    subject: str,
    body: str,
    html_body: str | None = None,
) -> None:
    """
    Send an email using the configured SMTP server.
    """

    if not settings.SMTP_HOST:
        raise EmailDeliveryError("SMTP_HOST is not configured.")

    if not settings.SMTP_FROM_EMAIL:
        raise EmailDeliveryError("SMTP_FROM_EMAIL is not configured.")

    if settings.SMTP_USE_SSL and settings.SMTP_USE_TLS:
        raise EmailDeliveryError(
            "SMTP_USE_SSL and SMTP_USE_TLS cannot both be enabled."
        )

    if bool(settings.SMTP_USERNAME) != bool(settings.SMTP_PASSWORD):
        raise EmailDeliveryError(
            "Both SMTP_USERNAME and SMTP_PASSWORD must be configured."
        )

    message = EmailMessage()

    message["Subject"] = subject
    message["From"] = (
        f"{settings.SMTP_FROM_NAME} <{settings.SMTP_FROM_EMAIL}>"
    )
    message["To"] = recipient

    message.set_content(body)

    if html_body:
        message.add_alternative(
            html_body,
            subtype="html",
        )

    try:
        if settings.SMTP_USE_SSL:
            with smtplib.SMTP_SSL(
                settings.SMTP_HOST,
                settings.SMTP_PORT,
                timeout=20,
            ) as server:
                _authenticate(server)
                server.send_message(message)

        else:
            with smtplib.SMTP(
                settings.SMTP_HOST,
                settings.SMTP_PORT,
                timeout=20,
            ) as server:

                server.ehlo()

                if settings.SMTP_USE_TLS:
                    server.starttls()
                    server.ehlo()

                _authenticate(server)
                server.send_message(message)

    except (smtplib.SMTPException, OSError) as exc:
        raise EmailDeliveryError(
            "Unable to deliver the email."
        ) from exc


def _authenticate(server: smtplib.SMTP) -> None:
    """
    Authenticate with the SMTP server when credentials are configured.
    """
    if settings.SMTP_USERNAME and settings.SMTP_PASSWORD:
        server.login(
            settings.SMTP_USERNAME,
            settings.SMTP_PASSWORD,
        )


def send_password_reset_email(
    recipient: str,
    token: str,
) -> None:
    """
    Send a password-reset email containing a one-time reset link.
    """

    reset_url = build_password_reset_url(token)

    subject = "Reset your BluePen password"

    text_body = f"""
Hello,

We received a request to reset your BluePen account password.

Use the link below to choose a new password:

{reset_url}

This link will expire in {settings.PASSWORD_RESET_TOKEN_EXPIRE_MINUTES} minutes.

If you did not request a password reset, you can safely ignore this email.

BluePen Team
""".strip()

    safe_url = escape(reset_url, quote=True)
    safe_expiry = settings.PASSWORD_RESET_TOKEN_EXPIRE_MINUTES

    html_body = f"""
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Reset your BluePen password</title>
</head>
<body style="
    margin: 0;
    padding: 30px;
    background-color: #050817;
    font-family: Arial, sans-serif;
    color: #ffffff;
">
    <div style="
        max-width: 520px;
        margin: auto;
        padding: 35px;
        background-color: #11162b;
        border: 1px solid #343b65;
        border-radius: 16px;
    ">
        <h1 style="color: #a5b4fc;">BluePen</h1>

        <h2>Reset your password</h2>

        <p>
            We received a request to reset your BluePen account password.
        </p>

        <p>
            Click the button below to choose a new password.
        </p>

        <p style="margin: 30px 0;">
            <a href="{safe_url}" style="
                display: inline-block;
                padding: 14px 25px;
                background-color: #6366f1;
                color: #ffffff;
                text-decoration: none;
                border-radius: 8px;
                font-weight: bold;
            ">
                Reset Password
            </a>
        </p>

        <p>
            This link expires in {safe_expiry} minutes.
        </p>

        <p style="color: #a1a1aa; font-size: 13px;">
            If you did not request a password reset,
            you can safely ignore this email.
        </p>

        <hr style="border-color: #343b65;">

        <p style="color: #a1a1aa; font-size: 12px;">
            BluePen Team
        </p>
    </div>
</body>
</html>
"""

    send_email(
        recipient=recipient,
        subject=subject,
        body=text_body,
        html_body=html_body,
    )