from __future__ import annotations

import json
import os
from typing import Any
from urllib import error, request

from ..core.exceptions import AppError

DEFAULT_LLM_MODEL = "gemini-3.5-flash-lite"
DEFAULT_LLM_BASE_URL = "https://generativelanguage.googleapis.com/v1beta"


class LLMService:
    def __init__(
        self,
        *,
        api_key: str | None = None,
        model: str | None = None,
        base_url: str | None = None,
        timeout: float = 30.0,
        temperature: float = 0.2,
    ) -> None:
        self.api_key = (api_key or os.getenv("LLM_API_KEY") or "").strip()
        self.model = (
            model or os.getenv("LLM_MODEL") or DEFAULT_LLM_MODEL
        ).strip()
        self.base_url = (
            base_url or os.getenv("LLM_BASE_URL") or DEFAULT_LLM_BASE_URL
        ).rstrip("/")
        self.timeout = timeout
        self.temperature = temperature

    def generate_reply(
        self,
        *,
        system_prompt: str,
        history: list[dict[str, str]],
        user_message: str,
    ) -> str:
        if not self.api_key:
            raise AppError(
                "LLM_API_KEY is not configured",
                status_code=500,
                error="Configuration Error",
            )

        contents: list[dict[str, Any]] = []
        for item in history:
            role = "model" if item.get("role") == "assistant" else "user"
            text = (item.get("content") or "").strip()
            if text:
                contents.append({"role": role, "parts": [{"text": text}]})

        contents.append({"role": "user", "parts": [{"text": user_message}]})

        payload = {
            "systemInstruction": {
                "parts": [{"text": system_prompt}],
            },
            "contents": contents,
            "generationConfig": {
                "temperature": self.temperature,
            },
        }

        url = f"{self.base_url}/models/{self.model}:generateContent?key={self.api_key}"
        req = request.Request(
            url=url,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )

        try:
            with request.urlopen(req, timeout=self.timeout) as resp:
                raw_body = resp.read().decode("utf-8")
        except error.HTTPError as exc:
            body_text = ""
            try:
                body_text = exc.read().decode("utf-8", errors="replace")
            except Exception:
                pass

            if exc.code == 429:
                raise AppError(
                    "LLM rate limit reached. Please wait a moment and try again.",
                    status_code=429,
                    error="Rate Limit Exceeded",
                ) from exc

            raise AppError(
                f"LLM request failed with status {exc.code}",
                status_code=502,
                error="LLM Provider Error",
                payload={"provider_status": exc.code, "response": body_text[:500]},
            ) from exc
        except (error.URLError, TimeoutError) as exc:
            raise AppError(
                "Unable to reach the LLM service",
                status_code=503,
                error="LLM Unavailable",
            ) from exc

        try:
            data = json.loads(raw_body)
            candidates = data.get("candidates") or []
            parts = (
                ((candidates[0] or {}).get("content") or {}).get("parts") or []
            )
            reply_text = "".join(
                part.get("text", "")
                for part in parts
                if isinstance(part, dict) and isinstance(part.get("text"), str)
            ).strip()
        except (ValueError, IndexError, TypeError) as exc:
            raise AppError(
                "Malformed response from LLM provider",
                status_code=502,
                error="LLM Provider Error",
            ) from exc

        if not reply_text:
            raise AppError(
                "LLM returned an empty response",
                status_code=502,
                error="LLM Provider Error",
            )

        return reply_text