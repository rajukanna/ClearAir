"""Google Gemini GenAI service for multilingual, India-specific environmental guidance."""

import asyncio
import hashlib
import json
from typing import Any

from google import genai
from google.genai import types

from app.config import get_settings
from app.utils.cache import TTLCache
from app.utils.indian_data import SUPPORTED_LANGUAGES

_MODEL_CHAIN = ("gemini-3.1-flash-lite", "gemini-flash-latest", "gemini-3.8-flash")

_MEDICAL_DISCLAIMER = (
    "Note: ClearAir AI provides environmental and exposure-reduction guidance only, "
    "not medical diagnosis or treatment. For respiratory or cardiac symptoms, consult a qualified doctor "
    "and follow official CPCB / local health advisories."
)

_FALLBACK_TRANSLATION_HINTS: dict[str, dict[str, str]] = {
    "hi": {
        "prefix": "वायु गुणवत्ता सलाह",
        "disclaimer": "नोट: यह केवल पर्यावरणीय मार्गदर्शन है, चिकित्सा सलाह नहीं। गंभीर AQI में सरकारी/CPCB दिशानिर्देशों का पालन करें।",
    },
    "te": {
        "prefix": "వాయు నాణ్యత సూచన",
        "disclaimer": "గమనిక: ఇది కేవలం పర్యావరణ సూచన మాత్రమే, వైద్య సలహా కాదు. తీవ్రమైన AQI సమయంలో CPCB సూచనలను పాటించండి.",
    },
    "ta": {
        "prefix": "காற்று தர வழிகாட்டி",
        "disclaimer": "குறிப்பு: இது சுற்றுச்சூழல் வழிகாட்டுதல் மட்டுமே, மருத்துவ ஆலோசனை அல்ல. கடுமையான AQI-ல் CPCB அறிவுறுத்தல்களைப் பின்பற்றவும்.",
    },
    "kn": {
        "prefix": "ಗಾಳಿಯ ಗುಣಮಟ್ಟ ಮಾರ್ಗದರ್ಶಿ",
        "disclaimer": "ಗಮನಿಸಿ: ಇದು ಪರಿಸರ ಮಾರ್ಗದರ್ಶನ ಮಾತ್ರ, ವೈದ್ಯಕೀಯ ಸಲಹೆಯಲ್ಲ. ತೀವ್ರ AQI ಸಮಯದಲ್ಲಿ CPCB ಸೂಚನೆಗಳನ್ನು ಅನುಸರಿಸಿ.",
    },
    "ml": {
        "prefix": "വായു ഗുണനിലവാര നിർദ്ദേശം",
        "disclaimer": "കുറിപ്പ്: ഇത് പരിസ്ഥിതി മാർഗ്ഗനിർദ്ദേശം മാത്രമാണ്, വൈദ്യോപദേശമല്ല. ഗുരുതര AQI സമയത്ത് CPCB നിർദ്ദേശങ്ങൾ പാലിക്കുക.",
    },
    "mr": {
        "prefix": "हवा गुणवत्ता सल्ला",
        "disclaimer": "टीप: हे केवळ पर्यावरणीय मार्गदर्शन आहे, वैद्यकीय सल्ला नाही. गंभीर AQI दरम्यान CPCB मार्गदर्शक तत्त्वांचे पालन करा.",
    },
    "bn": {
        "prefix": "বায়ুর মান পরামর্শ",
        "disclaimer": "দ্রষ্টব্য: এটি শুধুমাত্র পরিবেশগত নির্দেশিকা, চিকিৎসা পরামর্শ নয়। গুরুতর AQI-তে CPCB নির্দেশিকা অনুসরণ করুন।",
    },
    "gu": {
        "prefix": "હવાની ગુણવત્તા માર્ગદર્શન",
        "disclaimer": "નોંધ: આ માત્ર પર્યાવરણીય માર્ગદર્શન છે, તબીબી સલાહ નથી. ગંભીર AQI દરમિયાન CPCB સૂચનાઓનું પાલન કરો.",
    },
    "pa": {
        "prefix": "ਹਵਾ ਗੁਣਵੱਤਾ ਸਲਾਹ",
        "disclaimer": "ਨੋਟ: ਇਹ ਸਿਰਫ਼ ਵਾਤਾਵਰਣ ਸਲਾਹ ਹੈ, ਡਾਕਟਰੀ ਸਲਾਹ ਨਹੀਂ। ਗੰਭੀਰ AQI ਦੌਰਾਨ CPCB ਦਿਸ਼ਾ-ਨਿਰਦੇਸ਼ਾਂ ਦੀ ਪਾਲਣਾ ਕਰੋ।",
    },
}


class GeminiAssistantService:
    """Backend-only Gemini GenAI wrapper with caching, structured JSON, and safe fallbacks."""

    def __init__(self) -> None:
        self._cache: TTLCache[dict[str, Any]] = TTLCache(max_size=256, default_ttl_seconds=600)
        self._client: genai.Client | None = None
        self._client_api_key: str = ""

    def _get_client(self, api_key: str) -> genai.Client:
        if self._client is None or self._client_api_key != api_key:
            self._client = genai.Client(api_key=api_key)
            self._client_api_key = api_key
        return self._client

    def _build_cache_key(self, message: str, city_id: str, language: str, aqi_val: int | None, priority: str) -> str:
        raw = f"{message.strip().lower()}|{city_id}|{language}|{aqi_val}|{priority}"
        return hashlib.sha256(raw.encode("utf-8")).hexdigest()

    def _deterministic_fallback(
        self,
        *,
        city_name: str,
        aqi_data: dict[str, Any],
        weather_data: dict[str, Any],
        language: str,
        priority: str,
    ) -> dict[str, Any]:
        aqi = aqi_data.get("aqi")
        category = aqi_data.get("category", "Unavailable")
        pm25 = aqi_data.get("pollutants", {}).get("pm25", {}).get("value")
        temp = weather_data.get("temp_c")
        is_severe_or_poor = aqi is not None and aqi >= 201

        lang_hint = _FALLBACK_TRANSLATION_HINTS.get(language)
        prefix = f"[{lang_hint['prefix']}] " if lang_hint else ""
        disclaimer = lang_hint["disclaimer"] if lang_hint else _MEDICAL_DISCLAIMER

        aqi_str = f"CPCB AQI {aqi} ({category})" if aqi is not None else "CPCB AQI currently unavailable"
        pm_str = f"PM2.5 is {pm25} µg/m³" if pm25 is not None else "PM2.5 reading unavailable"
        temp_str = f"{temp}°C" if temp is not None else "current local weather"

        if is_severe_or_poor:
            outdoor = (
                f"Avoid strenuous outdoor exercise in {city_name} while {aqi_str}. "
                "Prefer indoor workouts and wear a well-fitted N95/FFP2 mask if commuting outdoors."
            )
            indoor = [
                "Wet-mop floors instead of dry sweeping to trap settled dust (Free – ₹200).",
                "Keep windows closed during peak morning/evening smog; use kitchen exhaust while cooking.",
                "Avoid indoor tobacco smoke, mosquito coils, and heavy incense combustion.",
            ]
        else:
            outdoor = (
                f"Conditions in {city_name} are {aqi_str} ({temp_str}). "
                "Moderate outdoor walks are reasonable, preferably on low-traffic residential streets."
            )
            indoor = [
                "Cross-ventilate rooms briefly when outdoor AQI stays below 100.",
                "Wet-wipe window sills and rinse split/window AC mesh filters every 2–3 weeks (Free).",
                "Keep cooking areas well-ventilated with an exhaust fan.",
            ]

        if priority == "affordability":
            indoor.append("Budget focus: Prioritize free source-control and wet-mopping before buying filtration hardware.")

        return {
            "summary": f"{prefix}{city_name}: {aqi_str}, {pm_str} ({aqi_data.get('data_mode', 'DEMO')} mode).",
            "outdoor_advice": outdoor,
            "indoor_actions": indoor,
            "commute_tip": f"Prefer metro/suburban rail or electric public buses in {city_name} where available to cut traffic exposure.",
            "health_caution": disclaimer,
            "language": language,
            "model_used": "deterministic-fallback",
            "is_fallback": True,
        }

    async def generate_guidance(
        self,
        *,
        message: str,
        aqi_data: dict[str, Any],
        weather_data: dict[str, Any],
        language: str,
        preferences: dict[str, Any],
    ) -> dict[str, Any]:
        settings = get_settings()
        lang_info = SUPPORTED_LANGUAGES.get(language, SUPPORTED_LANGUAGES["en"])
        city_name = aqi_data["city"]
        priority = preferences.get("priority", "affordability")

        cache_key = self._build_cache_key(message, aqi_data["city_id"], language, aqi_data.get("aqi"), priority)
        cached = self._cache.get(cache_key)
        if cached is not None:
            return {**cached, "aqi_context_used": {"aqi": aqi_data.get("aqi"), "category": aqi_data.get("category"), "data_mode": aqi_data.get("data_mode")}}

        if not settings.gemini_api_key:
            fb = self._deterministic_fallback(
                city_name=city_name,
                aqi_data=aqi_data,
                weather_data=weather_data,
                language=language,
                priority=priority,
            )
            fb["aqi_context_used"] = {"aqi": aqi_data.get("aqi"), "category": aqi_data.get("category"), "data_mode": aqi_data.get("data_mode")}
            return fb

        system_prompt = f"""You are ClearAir AI India, an Indian environmental & clean-air assistant.
Respond strictly in {lang_info['name']} ({lang_info['native']}) using proper Unicode script.
Use ONLY the provided environmental measurements; NEVER invent or alter AQI numbers.
Remember:
- Use India's CPCB AQI scale (0-50 Good, 51-100 Satisfactory, 101-200 Moderate, 201-300 Poor, 301-400 Very Poor, 401-500 Severe).
- Understand Indian realities: winter temperature inversions, construction/road dust, traffic exhaust, LPG cooking fumes, Diwali firecrackers, and regional crop-residue smoke (do not blame individual farmers).
- Express any costs in Indian Rupees (₹) and prioritize accessible, affordable household solutions first.
- Never claim indoor plants alone purify household air.
- Never diagnose medical conditions or replace medical advice; for Poor/Very Poor/Severe AQI advise following official CPCB/GRAP and local health authority advisories.

Return ONLY valid JSON matching this schema:
{{
  "summary": "2-3 sentence direct answer referencing the actual city AQI/pollutants",
  "outdoor_advice": "Clear guidance on outdoor walks, exercise, or masks",
  "indoor_actions": ["Action 1 with ₹ cost if applicable", "Action 2", "Action 3"],
  "commute_tip": "India-specific sustainable commute & exposure-reduction tip",
  "health_caution": "Concise safety & non-medical disclaimer in the selected language"
}}"""

        user_prompt = json.dumps(
            {
                "user_question": message,
                "city": city_name,
                "state": aqi_data["state"],
                "aqi_reading": {
                    "cpcb_aqi": aqi_data.get("aqi"),
                    "category": aqi_data.get("category"),
                    "data_mode": aqi_data.get("data_mode"),
                    "prominent_pollutant": aqi_data.get("prominent_pollutant"),
                    "pm25_ug_m3": aqi_data.get("pollutants", {}).get("pm25", {}).get("value"),
                    "pm10_ug_m3": aqi_data.get("pollutants", {}).get("pm10", {}).get("value"),
                    "no2_ug_m3": aqi_data.get("pollutants", {}).get("no2", {}).get("value"),
                },
                "weather": {
                    "temp_c": weather_data.get("temp_c"),
                    "humidity_pct": weather_data.get("humidity"),
                    "wind_kph": weather_data.get("wind_kph"),
                    "condition": weather_data.get("condition"),
                },
                "user_preferences": preferences,
            },
            ensure_ascii=False,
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
                raw_text = (response.text or "").strip()
                if not raw_text:
                    continue
                parsed = json.loads(raw_text)
                if not isinstance(parsed, dict) or not parsed.get("summary"):
                    continue

                result = {
                    "summary": str(parsed.get("summary", "")).strip(),
                    "outdoor_advice": str(parsed.get("outdoor_advice", "")).strip(),
                    "indoor_actions": [str(a).strip() for a in parsed.get("indoor_actions", []) if str(a).strip()][:5],
                    "commute_tip": str(parsed.get("commute_tip", "")).strip(),
                    "health_caution": str(parsed.get("health_caution", _MEDICAL_DISCLAIMER)).strip(),
                    "language": language,
                    "model_used": model_name,
                    "is_fallback": False,
                }
                if not result["indoor_actions"]:
                    result["indoor_actions"] = ["Wet-mop floors daily and keep kitchen exhaust running during cooking."]
                self._cache.set(cache_key, result)
                return {**result, "aqi_context_used": {"aqi": aqi_data.get("aqi"), "category": aqi_data.get("category"), "data_mode": aqi_data.get("data_mode")}}
            except Exception:
                continue

        fb = self._deterministic_fallback(
            city_name=city_name,
            aqi_data=aqi_data,
            weather_data=weather_data,
            language=language,
            priority=priority,
        )
        fb["aqi_context_used"] = {"aqi": aqi_data.get("aqi"), "category": aqi_data.get("category"), "data_mode": aqi_data.get("data_mode")}
        return fb


gemini_service = GeminiAssistantService()
