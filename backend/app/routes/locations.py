"""Indian cities, states, PIN code search, geolocation nearest lookup, and saved locations."""

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.middleware.deps import get_current_user
from app.models import SavedLocation, User
from app.schemas import SavedLocationCreate, SavedLocationResponse
from app.utils.indian_data import (
    CITY_BY_ID,
    INDIAN_CITIES,
    INDIAN_STATES_UTS,
    SUPPORTED_LANGUAGES,
    find_city_by_query,
    find_nearest_city,
)
from app.utils.security import sanitize_required_text

router = APIRouter(prefix="/locations", tags=["Indian Locations"])


@router.get("/meta")
def get_localization_meta() -> dict:
    return {
        "states_uts": INDIAN_STATES_UTS,
        "languages": SUPPORTED_LANGUAGES,
        "timezone": "Asia/Kolkata (IST, UTC+5:30)",
        "currency": "INR (₹)",
    }


@router.get("/cities")
def list_cities(
    state: str | None = Query(default=None),
    q: str | None = Query(default=None, max_length=80),
) -> dict:
    if q:
        q_clean = q.strip()
        if q_clean.isdigit() and len(q_clean) == 6:
            matches = find_city_by_query(q_clean)
            if not matches:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"PIN code {q_clean} is not mapped yet. Please select your city or state manually.",
                )
        else:
            matches = find_city_by_query(q_clean)
            if not matches:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"No supported Indian city or district matched '{q_clean}'.",
                )
    else:
        matches = INDIAN_CITIES

    if state:
        matches = [c for c in matches if c["state"].lower() == state.strip().lower()]

    return {
        "count": len(matches),
        "cities": [
            {
                "id": c["id"],
                "city": c["city"],
                "district": c["district"],
                "state": c["state"],
                "lat": c["lat"],
                "lon": c["lon"],
                "pincodes": c["pincodes"],
                "cpcb_station": c["cpcb_station"],
            }
            for c in matches
        ],
    }


@router.get("/geolocate")
def geolocate_nearest(
    lat: float = Query(..., ge=-90.0, le=90.0),
    lon: float = Query(..., ge=-180.0, le=180.0),
) -> dict:
    city, distance_km = find_nearest_city(lat, lon)
    return {
        "city_id": city["id"],
        "city": city["city"],
        "district": city["district"],
        "state": city["state"],
        "distance_km": distance_km,
        "outside_india_bounds": not (6.0 <= lat <= 37.5 and 68.0 <= lon <= 97.5),
    }


@router.get("/saved", response_model=list[SavedLocationResponse])
def list_saved_locations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[SavedLocationResponse]:
    rows = (
        db.query(SavedLocation)
        .filter(SavedLocation.user_id == current_user.id)
        .order_by(SavedLocation.created_at.desc())
        .all()
    )
    res: list[SavedLocationResponse] = []
    for row in rows:
        c = CITY_BY_ID.get(row.city_id)
        if not c:
            continue
        res.append(
            SavedLocationResponse(
                id=row.id,
                city_id=row.city_id,
                city_name=c["city"],
                state=c["state"],
                label=row.label,
                pincode=row.pincode,
            )
        )
    return res


@router.post("/saved", response_model=SavedLocationResponse, status_code=status.HTTP_201_CREATED)
def add_saved_location(
    payload: SavedLocationCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> SavedLocationResponse:
    city = CITY_BY_ID.get(payload.city_id)
    if not city:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid Indian city_id.")

    count = db.query(SavedLocation).filter(SavedLocation.user_id == current_user.id).count()
    if count >= 10:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Maximum 10 saved locations allowed.")

    loc = SavedLocation(
        user_id=current_user.id,
        city_id=payload.city_id,
        label=sanitize_required_text(payload.label, "Label", min_length=1, max_length=80),
        pincode=payload.pincode,
    )
    db.add(loc)
    db.commit()
    db.refresh(loc)

    return SavedLocationResponse(
        id=loc.id,
        city_id=loc.city_id,
        city_name=city["city"],
        state=city["state"],
        label=loc.label,
        pincode=loc.pincode,
    )


@router.delete("/saved/{location_id}")
def delete_saved_location(
    location_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    loc = (
        db.query(SavedLocation)
        .filter(SavedLocation.id == location_id, SavedLocation.user_id == current_user.id)
        .first()
    )
    if not loc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Saved location not found.")
    db.delete(loc)
    db.commit()
    return {"deleted": True, "id": location_id}
