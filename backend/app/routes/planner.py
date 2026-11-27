"""India-Specific Daily Routine Planner endpoints."""

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.middleware.deps import get_current_user, get_optional_user
from app.models import RoutineCompletion, User
from app.schemas import RoutineToggleRequest
from app.services.aqi_provider import aqi_service
from app.services.routine_service import LIFESTYLE_LABELS, generate_daily_routine
from app.utils.indian_data import get_city_or_404
from app.utils.time_ist import now_ist

router = APIRouter(prefix="/planner", tags=["Daily Routine Planner"])


@router.get("/lifestyles")
def list_lifestyles() -> dict:
    return {"lifestyles": [{"id": k, "label": v} for k, v in LIFESTYLE_LABELS.items()]}


@router.get("/daily/{city_id}")
async def get_daily_planner(
    city_id: str,
    lifestyle: str = Query(default="office"),
    current_user: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
) -> dict:
    city_data = get_city_or_404(city_id)

    if lifestyle not in LIFESTYLE_LABELS:
        lifestyle = "office"

    aqi_data = await aqi_service.get_city_aqi(city_data)
    today_ist = now_ist().strftime("%Y-%m-%d")

    completed_keys: set[str] = set()
    if current_user is not None:
        rows = (
            db.query(RoutineCompletion)
            .filter(
                RoutineCompletion.user_id == current_user.id,
                RoutineCompletion.date_ist == today_ist,
                RoutineCompletion.completed.is_(True),
            )
            .all()
        )
        completed_keys = {r.item_key for r in rows}

    routine = generate_daily_routine(
        city_name=city_data["city"],
        aqi=aqi_data["aqi"],
        category=aqi_data["category"],
        lifestyle_role=lifestyle,
        completed_keys=completed_keys,
    )
    routine["date_ist"] = today_ist
    routine["is_demo"] = aqi_data["is_demo"]
    return routine


@router.post("/toggle")
def toggle_routine_item(
    payload: RoutineToggleRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    date_ist = payload.date_ist or now_ist().strftime("%Y-%m-%d")
    existing = (
        db.query(RoutineCompletion)
        .filter(
            RoutineCompletion.user_id == current_user.id,
            RoutineCompletion.date_ist == date_ist,
            RoutineCompletion.item_key == payload.item_key,
        )
        .first()
    )
    if existing:
        existing.completed = payload.completed
        existing.period = payload.period
    else:
        db.add(
            RoutineCompletion(
                user_id=current_user.id,
                date_ist=date_ist,
                item_key=payload.item_key,
                period=payload.period,
                completed=payload.completed,
            )
        )
    db.commit()
    return {"item_key": payload.item_key, "completed": payload.completed, "date_ist": date_ist}
