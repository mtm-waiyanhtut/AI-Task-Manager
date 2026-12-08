from __future__ import annotations

from html import escape
import logging
import os
import resend

logger = logging.getLogger(__name__)

RESET_TTL_MINUTES = 30
APP_NAME = "AI-Task-Manager"


def build_reset_link(raw_token: str) -> str:
    reset_base = os.getenv(
        "FRONTEND_RESET_URL", "http://localhost:5173/reset-password"
    ).rstrip("/")
    return f"{reset_base}?token={raw_token}"


def _log_reset_link(to_email: str, reset_link: str, reason: str) -> None:
    logger.warning(
        "Password reset fallback (%s) for %s: %s", reason, to_email, reset_link
    )


def _build_password_reset_content(reset_link: str) -> tuple[str, str]:
    safe_link = escape(reset_link, quote=True)
    safe_app = escape(APP_NAME)

    text_body = (
        f"{APP_NAME} - Password Reset\n\n"
        f"We received a request to reset the password for your account.\n"
        f"Reset your password (valid for {RESET_TTL_MINUTES} minutes):\n"
        f"{reset_link}\n\n"
        f"If you did not request this, you can safely ignore this email."
    )

    html_body = f"""<!doctype html>
<html lang="en">
  <body style="margin:0;padding:0;background-color:#f4f5f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#111827;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f5f7;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background-color:#ffffff;border:1px solid #e5e7eb;border-radius:16px;overflow:hidden;">
            <tr>
              <td style="padding:24px 28px;border-bottom:1px solid #f1f5f9;">
                <div style="font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#4f46e5;">
                  {safe_app}
                </div>
                <h1 style="margin:8px 0 0;font-size:22px;line-height:1.3;font-weight:600;color:#111827;">
                  Reset your password
                </h1>
              </td>
            </tr>
            <tr>
              <td style="padding:24px 28px;font-size:15px;line-height:1.6;color:#374151;">
                <p style="margin:0 0 16px;">
                  We received a request to reset your password. Click the button below to choose a new password. This link expires in <strong>{RESET_TTL_MINUTES} minutes</strong>.
                </p>
                <table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0;">
                  <tr>
                    <td align="center" style="border-radius:10px;background-color:#111827;">
                      <a
                        href="{safe_link}"
                        style="display:inline-block;padding:12px 22px;font-size:14px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:10px;"
                      >
                        Reset password
                      </a>
                    </td>
                  </tr>
                </table>
                <p style="margin:0 0 8px;font-size:13px;color:#6b7280;">
                  Button not working? Copy and paste this link into your browser:
                </p>
                <p style="margin:0 0 20px;font-size:12px;line-height:1.5;word-break:break-all;color:#4b5563;background-color:#f9fafb;padding:10px 12px;border-radius:8px;border:1px solid #e5e7eb;">
                  <a href="{safe_link}" style="color:#4f46e5;text-decoration:none;">{safe_link}</a>
                </p>
                <p style="margin:0;font-size:13px;color:#6b7280;">
                  If you did not request a password reset, you can safely ignore this email—your password will remain unchanged.
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 28px;background-color:#f9fafb;border-top:1px solid #f1f5f9;font-size:12px;color:#6b7280;">
                Sent by {safe_app}
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>"""

    return html_body, text_body


def send_password_reset_email(*, to_email: str, raw_token: str) -> None:
    reset_link = build_reset_link(raw_token)
    api_key = os.getenv("RESEND_API_KEY", "").strip()
    sender = os.getenv("MAIL_FROM", "onboarding@resend.dev").strip()
    force_log = os.getenv("MAIL_DEV_LOG_ONLY", "").strip().lower() in {"1", "true", "yes"}

    if force_log or not api_key:
        _log_reset_link(to_email, reset_link, "dev log mode or missing RESEND_API_KEY")
        return

    html_body, text_body = _build_password_reset_content(reset_link)
    resend.api_key = api_key
    try:
        resend.Emails.send({
            "from": sender,
            "to": [to_email],
            "subject": f"Reset your {APP_NAME} password",
            "html": html_body,
            "text": text_body,
        })
    except Exception as exc:
        # Avoid 500s on transient/network TLS timeouts in dev, while still logging visibility
        _log_reset_link(to_email, reset_link, f"Resend error: {exc}")