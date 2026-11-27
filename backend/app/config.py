"""Application configuration loaded from backend environment variables."""

from functools import lru_cache
from pathlib import Path
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    """Typed runtime settings for ClearAir AI India backend."""

    app_name: str = "ClearAir AI India"
    app_env: str = "development"
    debug: bool = False

    jwt_secret_key: str = "clearair-dev-only-secret-change-in-prod-2026"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 1440

    database_url: str = f"sqlite:///{(BACKEND_DIR / 'clearair.db').as_posix()}"
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    gemini_api_key: str = ""
    gemini_model: str = "gemini-3.1-flash-lite"

    data_gov_in_api_key: str = ""
    data_gov_in_cpcb_resource_id: str = "3b01bcb8-0b14-4abf-b6f2-c1bfd384ba69"
    openaq_api_key: str = ""
    openweather_api_key: str = ""
    enable_open_meteo: bool = True

    aqi_cache_ttl_seconds: int = 900
    ai_rate_limit: str = "20/minute"

    model_config = SettingsConfigDict(
        env_file=str(BACKEND_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origin_list(self) -> List[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
