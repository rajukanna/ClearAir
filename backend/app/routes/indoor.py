"""Indoor Air Quality Hub - Affordable Indian Solutions."""

from fastapi import APIRouter, Query

from app.utils.indian_data import INDOOR_PLANTS_NOTE, INDOOR_SOLUTIONS

router = APIRouter(prefix="/indoor", tags=["Indoor Air Quality Hub"])


@router.get("/solutions")
def list_indoor_solutions(tier: str | None = Query(default=None)) -> dict:
    solutions = INDOOR_SOLUTIONS
    if tier and tier.lower() != "all":
        solutions = [s for s in INDOOR_SOLUTIONS if s["tier"].lower() == tier.lower()]

    return {
        "currency": "INR (₹)",
        "cost_disclaimer": "Prices in ₹ are illustrative Indian market ranges for household planning; verify current retail prices before purchasing.",
        "plants_scientific_note": INDOOR_PLANTS_NOTE,
        "count": len(solutions),
        "solutions": solutions,
    }
