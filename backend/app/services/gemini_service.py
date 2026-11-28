"""Google Gemini GenAI service for multilingual, India-specific environmental guidance."""

import asyncio
import hashlib
import json
import logging
from typing import Any

from google import genai
from google.genai import errors as genai_errors
from google.genai import types

from app.config import get_settings
from app.services.gemini_prompts import (
    MEDICAL_DISCLAIMER,
    build_deterministic_fallback,
    build_gemini_prompts,
)
from app.utils.cache import TTLCache

logger = logging.getLogger("clearair.gemini")
_MODEL_CHAIN = ("gemini-3.1-flash-lite", "gemini-flash-latest", "gemini-3.8-flash")
_DEFAULT_INDOOR_ACTION = "Wet-mop floors daily and keep kitchen exhaust running during cooking."


class GeminiAssistantService:
    """Backend-only Gemini GenAI wrapper with caching, structured JSON, and safe fallbacks."""

    def __init__(self) -> None:
        self._cache: TTLCache[dict[str, Any]] = TTLCache(max_size=256, default_ttl_seconds=600)
        self._client: genai.Client | None = None
        self._client_api_key: str = ""

    def _get_client(self, api_key: str) -> genai.Client:
        """Lazily construct or refresh the Google GenAI client when the API key changes."""
        if self._client is None or self._client_api_key != api_key:
            self._client = genai.Client(api_key=api_key)
            self._client_api_key = api_key
        return self._client

    @staticmethod
    def _build_cache_key(message: str, city_id: str, language: str, aqi_val: int | None, priority: str) -> str:
        raw = f"{message.strip().lower()}|{city_id}|{language}|{aqi_val}|{priority}"
        return hashlib.sha256(raw.encode("utf-8")).hexdigest()

    @staticmethod
    def _with_aqi_context(payload: dict[str, Any], aqi_data: dict[str, Any]) -> dict[str, Any]:
        return {
            **payload,
            "aqi_context_used": {
                "aqi": aqi_data.get("aqi"),
                "category": aqi_data.get("category"),
                "data_mode": aqi_data.get("data_mode"),
            },
        }

    @staticmethod
    def _parse_model_json(raw_text: str, language: str, model_name: str) -> dict[str, Any] | None:
        """Parse and normalize a structured Gemini JSON response."""
        stripped = raw_text.strip()
        if not stripped:
            return None
        parsed = json.loads(stripped)
        if not isinstance(parsed, dict) or not parsed.get("summary"):
            return None
        indoor_actions = [str(a).strip() for a in parsed.get("indoor_actions", []) if str(a).strip()][:5]
        return {
            "summary": str(parsed.get("summary", "")).strip(),
            "outdoor_advice": str(parsed.get("outdoor_advice", "")).strip(),
            "indoor_actions": indoor_actions or [_DEFAULT_INDOOR_ACTION],
            "commute_tip": str(parsed.get("commute_tip", "")).strip(),
            "health_caution": str(parsed.get("health_caution", MEDICAL_DISCLAIMER)).strip(),
            "language": language,
            "model_used": model_name,
            "is_fallback": False,
        }

    def _fallback_payload(
        self,
        *,
        aqi_data: dict[str, Any],
        weather_data: dict[str, Any],
        language: str,
        priority: str,
    ) -> dict[str, Any]:
        """Build a deterministic AQI-grounded response annotated with current AQI metadata."""
        fb = build_deterministic_fallback(
            city_name=aqi_data["city"],
            aqi_data=aqi_data,
            weather_data=weather_data,
            language=language,
            priority=priority,
        )
        return self._with_aqi_context(fb, aqi_data)

    async def generate_guidance(
        self,
        *,
        message: str,
        aqi_data: dict[str, Any],
        weather_data: dict[str, Any],
        language: str,
        preferences: dict[str, Any],
    ) -> dict[str, Any]:
        """Generate structured multilingual guidance via Gemini, falling back gracefully on outages."""
        settings = get_settings()
        priority = preferences.get("priority", "affordability")
        cache_key = self._build_cache_key(message, aqi_data["city_id"], language, aqi_data.get("aqi"), priority)
        cached = self._cache.get(cache_key)
        if cached is not None:
            return self._with_aqi_context(cached, aqi_data)

        if not settings.gemini_api_key:
            return self._fallback_payload(aqi_data=aqi_data, weather_data=weather_data, language=language, priority=priority)

        system_prompt, user_prompt = build_gemini_prompts(
            message=message,
            aqi_data=aqi_data,
            weather_data=weather_data,
            language=language,
            preferences=preferences,
        )
        client = self._get_client(settings.gemini_api_key)
        models_to_try = [settings.gemini_model] + [m for m in _MODEL_CHAIN if m != settings.gemini_model]

        for model_name in models_to_try:
            try:
                response = await asyncio.to_thread(
                    client.models.generate_content,
                    model=model_name,
                    contents=user_prompt,
                    config=types.GenerateContentConfig(
                        system_instruction=system_prompt,
                        temperature=0.35,
                        response_mime_type="application/json",
                    ),
                )
                result = self._parse_model_json(response.text or "", language, model_name)
                if result is not None:
                    self._cache.set(cache_key, result)
                    return self._with_aqi_context(result, aqi_data)
            except (
                genai_errors.APIError,
                json.JSONDecodeError,
                ValueError,
                TypeError,
                OSError,
                TimeoutError,
                RuntimeError,
            ) as exc:
                logger.warning("Gemini model %s unavailable (%s); trying next fallback.", model_name, type(exc).__name__)

        return self._fallback_payload(aqi_data=aqi_data, weather_data=weather_data, language=language, priority=priority)


gemini_service = GeminiAssistantService()
