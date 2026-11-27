"""Pydantic v2 request & response schemas with strict validation."""

from typing import Literal, Optional

from pydantic import BaseModel, EmailStr, Field, field_validator

from app.utils.indian_data import SUPPORTED_LANGUAGES


class UserRegisterRequest(BaseModel):
    email: EmailStr
    full_name: str = Field(min_length=2, max_length=100)
    password: str = Field(min_length=8, max_length=128)
    consent_dpdp: bool = Field(description="Explicit consent under DPDP Act 2023")
    preferred_city_id: str = Field(default="delhi", max_length=64)
    preferred_language: str = Field(default="en", max_length=10)

    @field_validator("consent_dpdp")
    @classmethod
    def must_consent(cls, v: bool) -> bool:
        if not v:
            raise ValueError("Explicit consent under DPDP Act 2023 is required to create an account.")
        return v

    @field_validator("preferred_language")
    @classmethod
    def validate_lang(cls, v: str) -> str:
        if v not in SUPPORTED_LANGUAGES:
            raise ValueError("Unsupported language code.")
        return v


class UserLoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserProfileResponse"


class UserPreferencesPayload(BaseModel):
    city_id: str = Field(default="delhi", max_length=64)
    locality: str = Field(default="", max_length=120)
    household_size: int = Field(default=4, ge=1, le=20)
    preferred_language: str = Field(default="en", max_length=10)
    commute_method: str = Field(default="metro", max_length=64)
    work_schedule: str = Field(default="9am-6pm", max_length=64)
    lifestyle_mode: Literal["indoor", "outdoor", "mixed"] = "mixed"
    lifestyle_role: Literal[
        "office", "school", "college", "wfh", "senior", "homemaker", "outdoor_worker"
    ] = "office"
    monthly_budget_inr: int = Field(default=2000, ge=0, le=500000)
    sustainability_goals: str = Field(default="Reduce exposure and commute emissions", max_length=255)
    priority: Literal["affordability", "convenience", "impact"] = "affordability"

    @field_validator("preferred_language")
    @classmethod
    def validate_lang(cls, v: str) -> str:
        if v not in SUPPORTED_LANGUAGES:
            raise ValueError("Unsupported language code.")
        return v


class UserProfileResponse(BaseModel):
    id: int
    email: str
    full_name: str
    consent_dpdp: bool
    created_at_ist: str
    preferences: UserPreferencesPayload


class SavedLocationCreate(BaseModel):
    city_id: str = Field(min_length=2, max_length=64)
    label: str = Field(min_length=1, max_length=80)
    pincode: str = Field(default="", max_length=6)

    @field_validator("pincode")
    @classmethod
    def validate_pincode(cls, v: str) -> str:
        if v and (not v.isdigit() or len(v) != 6):
            raise ValueError("Indian PIN code must be exactly 6 digits.")
        return v


class SavedLocationResponse(BaseModel):
    id: int
    city_id: str
    city_name: str
    state: str
    label: str
    pincode: str


class AssistantQueryRequest(BaseModel):
    message: str = Field(min_length=2, max_length=1500)
    city_id: str = Field(default="delhi", max_length=64)
    language: str = Field(default="en", max_length=10)
    preferences: Optional[UserPreferencesPayload] = None

    @field_validator("language")
    @classmethod
    def validate_lang(cls, v: str) -> str:
        return v if v in SUPPORTED_LANGUAGES else "en"


class AssistantStructuredResponse(BaseModel):
    summary: str
    outdoor_advice: str
    indoor_actions: list[str]
    commute_tip: str
    health_caution: str
    language: str
    model_used: str
    is_fallback: bool
    aqi_context_used: dict


class RoutineToggleRequest(BaseModel):
    item_key: str = Field(min_length=2, max_length=80)
    period: Literal["Morning", "Afternoon", "Evening", "Night"]
    completed: bool
    date_ist: Optional[str] = None


class SustainabilityActionCreate(BaseModel):
    action_type: Literal[
        "metro_commute",
        "bus_commute",
        "carpool",
        "ev_ride",
        "cycle_walk",
        "electricity_saving",
        "waste_reduction",
        "community_cleanup",
    ]
    description: str = Field(default="", max_length=200)
    quantity: float = Field(gt=0, le=5000)


class CommunityPostCreate(BaseModel):
    city_id: str = Field(min_length=2, max_length=64)
    category: Literal["cleanliness", "plantation", "school", "apartment_challenge", "awareness"]
    title: str = Field(min_length=4, max_length=160)
    content: str = Field(min_length=10, max_length=1500)
    author_name: Optional[str] = Field(default=None, max_length=80)


class CommunityReportCreate(BaseModel):
    reason: str = Field(min_length=5, max_length=255)


class AlertSettingsPayload(BaseModel):
    aqi_threshold: int = Field(default=201, ge=50, le=500)
    pm25_threshold: float = Field(default=90.0, ge=10.0, le=500.0)
    notify_poor: bool = True
    notify_very_poor: bool = True
    notify_severe: bool = True
    notify_seasonal: bool = True
    notify_community: bool = True
    browser_notifications_enabled: bool = False
