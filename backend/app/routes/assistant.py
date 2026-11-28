"""GenAI Environmental Assistant powered by Google Gemini (rate-limited)."""

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import get_db
from app.middleware.deps import get_current_user, get_optional_user, limiter
from app.models import ChatMessage, User
from app.schemas import AssistantQueryRequest, AssistantStructuredResponse
from app.services.aqi_provider import aqi_service
from app.services.gemini_service import gemini_service
from app.services.weather_provider import weather_service
from app.utils.indian_data import get_city_or_404
from app.utils.security import sanitize_required_text
from app.utils.time_ist import format_ist_display

router = APIRouter(prefix="/assistant", tags=["GenAI Assistant"])
settings = get_settings()

EXAMPLE_QUESTIONS: list[str] = [
    "How can I protect my family during Delhi winter smog?",
    "Is it safe to go for a morning walk in Hyderabad today?",
    "How can I reduce indoor pollution during Diwali?",
    "What are affordable ways to reduce PM2.5 at home?",
    "Suggest a low-pollution daily routine for my family.",
    "How can I reduce pollution exposure while travelling to work?",
    "What can I do during severe AQI conditions?",
    "How can my apartment community reduce air pollution?",
]


def _resolve_preferences(payload: AssistantQueryRequest, current_user: User | None) -> dict:
    """Resolve guidance preferences from request overrides, stored profile, or defaults."""
    if payload.preferences is not None:
        return payload.preferences.model_dump()
    if current_user and current_user.preferences:
        prefs = current_user.preferences
        return {
            "household_size": prefs.household_size,
            "commute_method": prefs.commute_method,
            "work_schedule": prefs.work_schedule,
            "lifestyle_mode": prefs.lifestyle_mode,
            "monthly_budget_inr": prefs.monthly_budget_inr,
            "priority": prefs.priority,
        }
    return {
        "household_size": 4,
        "commute_method": "metro",
        "work_schedule": "9am-6pm",
        "lifestyle_mode": "mixed",
        "monthly_budget_inr": 2000,
        "priority": "affordability",
    }


@router.get("/examples")
def get_example_questions() -> dict:
    """Return suggested India-specific air-quality prompt starters."""
    return {"examples": EXAMPLE_QUESTIONS}


@router.post("/ask", response_model=AssistantStructuredResponse)
@limiter.limit(settings.ai_rate_limit)
async def ask_assistant(
    request: Request,
    payload: AssistantQueryRequest,
    current_user: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
) -> AssistantStructuredResponse:
    """Generate rate-limited, AQI-grounded multilingual guidance for a household question."""
    city_data = get_city_or_404(payload.city_id)
    clean_message = sanitize_required_text(payload.message, "Message", min_length=2, max_length=1500)
    aqi_data = await aqi_service.get_city_aqi(city_data)
    weather_data = await weather_service.get_weather(city_data)
    pref_dict = _resolve_preferences(payload, current_user)

    result = await gemini_service.generate_guidance(
        message=clean_message,
        aqi_data=aqi_data,
        weather_data=weather_data,
        language=payload.language,
        preferences=pref_dict,
    )

    if current_user is not None:
        db.add(
            ChatMessage(
                user_id=current_user.id,
                city_id=payload.city_id,
                language=payload.language,
                role="user",
                content=clean_message,
            )
        )
        db.add(
            ChatMessage(
                user_id=current_user.id,
                city_id=payload.city_id,
                language=payload.language,
                role="assistant",
                content=result["summary"],
            )
        )
        db.commit()

    return AssistantStructuredResponse(**result)


@router.get("/insights/{city_id}")
@limiter.limit(settings.ai_rate_limit)
async def get_daily_city_insight(request: Request, city_id: str, language: str = "en") -> dict:
    """Return a concise dashboard insight grounded in the city's current AQI & weather."""
    city_data = get_city_or_404(city_id)
    aqi_data = await aqi_service.get_city_aqi(city_data)
    weather_data = await weather_service.get_weather(city_data)

    insight = await gemini_service.generate_guidance(
        message=f"Give a concise daily household clean-air insight for {city_data['city']} today.",
        aqi_data=aqi_data,
        weather_data=weather_data,
        language=language,
        preferences={"priority": "affordability"},
    )
    return insight


@router.get("/history")
def get_chat_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    rows = (
        db.query(ChatMessage)
        .filter(ChatMessage.user_id == current_user.id)
        .order_by(ChatMessage.created_at.desc())
        .limit(20)
        .all()
    )
    return {
        "messages": [
            {
                "id": r.id,
                "city_id": r.city_id,
                "language": r.language,
                "role": r.role,
                "content": r.content,
                "created_display_ist": format_ist_display(r.created_at),
            }
            for r in rows
        ]
    }


@router.delete("/history")
def clear_chat_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    db.query(ChatMessage).filter(ChatMessage.user_id == current_user.id).delete()
    db.commit()
    return {"cleared": True}
