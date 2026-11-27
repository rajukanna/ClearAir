"""Authentication, personalization preferences, and DPDP Act 2023 privacy endpoints."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.middleware.deps import get_current_user
from app.models import (
    AlertSetting,
    ChatMessage,
    RoutineCompletion,
    SavedLocation,
    SustainabilityAction,
    User,
    UserPreference,
)
from app.schemas import (
    TokenResponse,
    UserLoginRequest,
    UserPreferencesPayload,
    UserProfileResponse,
    UserRegisterRequest,
)
from app.utils.indian_data import CITY_BY_ID
from app.utils.security import (
    create_access_token,
    hash_password,
    sanitize_required_text,
    sanitize_text,
    verify_password,
)
from app.utils.time_ist import format_ist_iso

router = APIRouter(prefix="/auth", tags=["Authentication & Privacy"])


def _to_profile_response(user: User) -> UserProfileResponse:
    pref = user.preferences
    prefs_payload = UserPreferencesPayload(
        city_id=pref.city_id if pref else "delhi",
        locality=pref.locality if pref else "",
        household_size=pref.household_size if pref else 4,
        preferred_language=pref.preferred_language if pref else "en",
        commute_method=pref.commute_method if pref else "metro",
        work_schedule=pref.work_schedule if pref else "9am-6pm",
        lifestyle_mode=pref.lifestyle_mode if pref else "mixed",  # type: ignore[arg-type]
        lifestyle_role=pref.lifestyle_role if pref else "office",  # type: ignore[arg-type]
        monthly_budget_inr=pref.monthly_budget_inr if pref else 2000,
        sustainability_goals=pref.sustainability_goals if pref else "Reduce exposure and commute emissions",
        priority=pref.priority if pref else "affordability",  # type: ignore[arg-type]
    )
    return UserProfileResponse(
        id=user.id,
        email=user.email,
        full_name=user.full_name,
        consent_dpdp=user.consent_dpdp,
        created_at_ist=format_ist_iso(user.created_at),
        preferences=prefs_payload,
    )


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register_user(payload: UserRegisterRequest, db: Session = Depends(get_db)) -> TokenResponse:
    email_norm = payload.email.strip().lower()
    existing = db.query(User).filter(User.email == email_norm).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="An account with this email already exists.")

    city_id = payload.preferred_city_id if payload.preferred_city_id in CITY_BY_ID else "delhi"
    user = User(
        email=email_norm,
        full_name=sanitize_required_text(payload.full_name, "Full name", min_length=2, max_length=100),
        password_hash=hash_password(payload.password),
        consent_dpdp=payload.consent_dpdp,
    )
    db.add(user)
    db.flush()

    prefs = UserPreference(
        user_id=user.id,
        city_id=city_id,
        preferred_language=payload.preferred_language,
    )
    alerts = AlertSetting(user_id=user.id)
    db.add(prefs)
    db.add(alerts)
    db.commit()
    db.refresh(user)

    token = create_access_token(str(user.id))
    return TokenResponse(access_token=token, user=_to_profile_response(user))


@router.post("/login", response_model=TokenResponse)
def login_user(payload: UserLoginRequest, db: Session = Depends(get_db)) -> TokenResponse:
    email_norm = payload.email.strip().lower()
    user = db.query(User).filter(User.email == email_norm).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password.")

    token = create_access_token(str(user.id))
    return TokenResponse(access_token=token, user=_to_profile_response(user))


@router.get("/me", response_model=UserProfileResponse)
def get_me(current_user: User = Depends(get_current_user)) -> UserProfileResponse:
    return _to_profile_response(current_user)


@router.put("/preferences", response_model=UserProfileResponse)
def update_preferences(
    payload: UserPreferencesPayload,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> UserProfileResponse:
    if payload.city_id not in CITY_BY_ID:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Unsupported Indian city identifier.")
    pref = current_user.preferences
    if pref is None:
        pref = UserPreference(user_id=current_user.id)
        db.add(pref)

    pref.city_id = payload.city_id
    pref.locality = sanitize_text(payload.locality, 120)
    pref.household_size = payload.household_size
    pref.preferred_language = payload.preferred_language
    pref.commute_method = sanitize_text(payload.commute_method, 64)
    pref.work_schedule = sanitize_text(payload.work_schedule, 64)
    pref.lifestyle_mode = payload.lifestyle_mode
    pref.lifestyle_role = payload.lifestyle_role
    pref.monthly_budget_inr = payload.monthly_budget_inr
    pref.sustainability_goals = sanitize_text(payload.sustainability_goals, 255)
    pref.priority = payload.priority
    db.commit()
    db.refresh(current_user)
    return _to_profile_response(current_user)


@router.get("/privacy/export")
def export_my_data(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    """DPDP Act 2023: Right to access and export personal data."""
    locations = db.query(SavedLocation).filter(SavedLocation.user_id == current_user.id).all()
    routines = db.query(RoutineCompletion).filter(RoutineCompletion.user_id == current_user.id).all()
    actions = db.query(SustainabilityAction).filter(SustainabilityAction.user_id == current_user.id).all()
    chats = db.query(ChatMessage).filter(ChatMessage.user_id == current_user.id).all()

    return {
        "exported_at_ist": format_ist_iso(),
        "law_reference": "Digital Personal Data Protection Act, 2023 (India)",
        "profile": _to_profile_response(current_user).model_dump(),
        "saved_locations": [
            {"city_id": loc.city_id, "label": loc.label, "pincode": loc.pincode} for loc in locations
        ],
        "routine_completions_count": len(routines),
        "sustainability_actions": [
            {
                "date_ist": a.date_ist,
                "action_type": a.action_type,
                "quantity": a.quantity,
                "co2_avoided_kg": a.co2_avoided_kg,
            }
            for a in actions
        ],
        "chat_messages_count": len(chats),
    }


@router.delete("/privacy/account", status_code=status.HTTP_200_OK)
def delete_my_account(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    """DPDP Act 2023: Right to erasure — permanently delete user account and personal records."""
    db.delete(current_user)
    db.commit()
    return {"deleted": True, "message": "Your ClearAir AI India account and personal data have been permanently erased."}
