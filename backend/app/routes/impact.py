"""Sustainability Impact Tracker endpoints with transparent emission assumptions."""

from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.middleware.deps import get_current_user, get_optional_user
from app.models import SustainabilityAction, User
from app.schemas import SustainabilityActionCreate
from app.services.impact_service import (
    ACTION_FACTORS,
    IMPACT_SCIENTIFIC_DISCLAIMER,
    calculate_co2_avoided,
)
from app.utils.security import sanitize_text
from app.utils.time_ist import now_ist

router = APIRouter(prefix="/impact", tags=["Sustainability Impact Tracker"])


def _compute_achievements(total_co2: float, action_count: int) -> list[dict]:
    badges = [
        {"id": "first_step", "title": "Clean-Air Starter", "target": "Log 1 sustainable action", "unlocked": action_count >= 1},
        {"id": "ten_kg", "title": "10 kg CO2 Saver", "target": "Avoid 10 kg CO2 through habits", "unlocked": total_co2 >= 10.0},
        {"id": "fifty_kg", "title": "Neighborhood Champion", "target": "Avoid 50 kg CO2", "unlocked": total_co2 >= 50.0},
        {"id": "consistent_10", "title": "Consistent Habit Builder", "target": "Complete 10 logged actions", "unlocked": action_count >= 10},
    ]
    return badges


def _build_weekly_series(today, actions: list[SustainabilityAction]) -> list[dict]:
    """Aggregate 7-day rolling CO2 savings keyed by IST date."""
    daily_map: dict[str, float] = {(today - timedelta(days=i)).isoformat(): 0.0 for i in range(6, -1, -1)}
    for action in actions:
        if action.date_ist in daily_map:
            daily_map[action.date_ist] = round(daily_map[action.date_ist] + action.co2_avoided_kg, 2)
    return [{"date_ist": day, "co2_kg": value} for day, value in daily_map.items()]


def _serialize_action(action: SustainabilityAction) -> dict:
    """Serialize a logged SustainabilityAction record with its catalog display label."""
    return {
        "id": action.id,
        "action_type": action.action_type,
        "label": ACTION_FACTORS.get(action.action_type, {}).get("label", action.action_type),
        "description": action.description,
        "quantity": action.quantity,
        "unit": action.unit,
        "co2_avoided_kg": action.co2_avoided_kg,
        "date_ist": action.date_ist,
    }


@router.get("/factors")
def get_emission_factors() -> dict:
    """Return emission-factor assumptions and scientific disclaimers."""
    return {
        "factors": ACTION_FACTORS,
        "scientific_disclaimer": IMPACT_SCIENTIFIC_DISCLAIMER,
    }


@router.get("/summary")
def get_impact_summary(
    current_user: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
) -> dict:
    """Return rolling weekly/monthly CO2 avoidance metrics and achievement status."""
    today = now_ist().date()
    week_start = (today - timedelta(days=6)).isoformat()
    month_start = today.replace(day=1).isoformat()

    if current_user is None:
        return {
            "authenticated": False,
            "total_co2_avoided_kg": 0.0,
            "weekly_co2_avoided_kg": 0.0,
            "monthly_co2_avoided_kg": 0.0,
            "total_actions": 0,
            "weekly_series": _build_weekly_series(today, []),
            "achievements": _compute_achievements(0.0, 0),
            "recent_actions": [],
            "scientific_disclaimer": IMPACT_SCIENTIFIC_DISCLAIMER,
            "factors": ACTION_FACTORS,
        }

    actions = (
        db.query(SustainabilityAction)
        .filter(SustainabilityAction.user_id == current_user.id)
        .order_by(SustainabilityAction.created_at.desc())
        .all()
    )

    total_co2 = round(sum(a.co2_avoided_kg for a in actions), 2)
    return {
        "authenticated": True,
        "total_co2_avoided_kg": total_co2,
        "weekly_co2_avoided_kg": round(sum(a.co2_avoided_kg for a in actions if a.date_ist >= week_start), 2),
        "monthly_co2_avoided_kg": round(sum(a.co2_avoided_kg for a in actions if a.date_ist >= month_start), 2),
        "total_actions": len(actions),
        "weekly_series": _build_weekly_series(today, actions),
        "achievements": _compute_achievements(total_co2, len(actions)),
        "recent_actions": [_serialize_action(a) for a in actions[:20]],
        "scientific_disclaimer": IMPACT_SCIENTIFIC_DISCLAIMER,
        "factors": ACTION_FACTORS,
    }


@router.post("/actions", status_code=status.HTTP_201_CREATED)
def log_sustainability_action(
    payload: SustainabilityActionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    co2_kg, unit = calculate_co2_avoided(payload.action_type, payload.quantity)
    date_ist = now_ist().strftime("%Y-%m-%d")
    cleaned_desc = sanitize_text(payload.description, 200) if payload.description else ""
    desc = cleaned_desc or ACTION_FACTORS[payload.action_type]["label"]

    row = SustainabilityAction(
        user_id=current_user.id,
        action_type=payload.action_type,
        description=desc,
        quantity=payload.quantity,
        unit=unit,
        co2_avoided_kg=co2_kg,
        date_ist=date_ist,
    )
    db.add(row)
    db.commit()
    db.refresh(row)

    return {
        "id": row.id,
        "action_type": row.action_type,
        "description": row.description,
        "quantity": row.quantity,
        "unit": row.unit,
        "co2_avoided_kg": row.co2_avoided_kg,
        "date_ist": row.date_ist,
    }


@router.delete("/actions/{action_id}")
def delete_sustainability_action(
    action_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    row = (
        db.query(SustainabilityAction)
        .filter(SustainabilityAction.id == action_id, SustainabilityAction.user_id == current_user.id)
        .first()
    )
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Action not found.")
    db.delete(row)
    db.commit()
    return {"deleted": True, "id": action_id}
