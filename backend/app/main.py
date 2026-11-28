"""FastAPI application entrypoint for ClearAir AI India."""

import logging
import os
import secrets
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded

from app.config import get_settings
from app.database import SessionLocal, init_db
from app.middleware.deps import limiter
from app.routes import (
    alerts,
    aqi,
    assistant,
    auth,
    community,
    health,
    impact,
    indoor,
    locations,
    planner,
    transport,
)
from app.routes.community import ensure_seed_community_posts
from app.utils.cache import close_http_client

settings = get_settings()
logger = logging.getLogger("clearair")


@asynccontextmanager
async def lifespan(_app: FastAPI):
    if settings.app_env == "production" and "change-in-prod" in settings.jwt_secret_key:
        logger.warning("Default JWT_SECRET_KEY detected; generating ephemeral runtime secret. Set JWT_SECRET_KEY in Cloud Run env vars.")
        settings.jwt_secret_key = secrets.token_urlsafe(48)
    init_db()
    db = SessionLocal()
    try:
        ensure_seed_community_posts(db)
    finally:
        db.close()
    yield
    await close_http_client()


app = FastAPI(
    title="ClearAir AI India API",
    description="GenAI-powered Indian air quality intelligence, CPCB NAQI analytics, daily routines, and sustainability tracker.",
    version="1.0.0",
    lifespan=lifespan,
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def add_security_headers(request: Request, call_next) -> Response:
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "geolocation=(self), notifications=(self), camera=(), microphone=()"
    return response


API_PREFIX = "/api/v1"
app.include_router(health.router, prefix=API_PREFIX)
app.include_router(auth.router, prefix=API_PREFIX)
app.include_router(locations.router, prefix=API_PREFIX)
app.include_router(aqi.router, prefix=API_PREFIX)
app.include_router(assistant.router, prefix=API_PREFIX)
app.include_router(planner.router, prefix=API_PREFIX)
app.include_router(indoor.router, prefix=API_PREFIX)
app.include_router(transport.router, prefix=API_PREFIX)
app.include_router(impact.router, prefix=API_PREFIX)
app.include_router(community.router, prefix=API_PREFIX)
app.include_router(alerts.router, prefix=API_PREFIX)

# Serve compiled React SPA bundle when deployed as a unified Cloud Run container
_STATIC_CANDIDATES = [
    Path(os.environ.get("STATIC_DIR", "")),
    Path(__file__).resolve().parent.parent / "static",
    Path(__file__).resolve().parent.parent.parent / "frontend" / "dist",
]
_STATIC_DIR = next((p for p in _STATIC_CANDIDATES if str(p) and (p / "index.html").is_file()), None)

if _STATIC_DIR is not None:
    assets_dir = _STATIC_DIR / "assets"
    if assets_dir.is_dir():
        app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="static-assets")

    @app.get("/{full_path:path}", include_in_schema=False)
    def serve_spa(full_path: str):
        if full_path.startswith("api/"):
            raise HTTPException(status_code=404, detail="API endpoint not found")
        candidate = (_STATIC_DIR / full_path).resolve()
        if full_path and candidate.is_file() and candidate.is_relative_to(_STATIC_DIR.resolve()):
            return FileResponse(str(candidate))
        return FileResponse(str(_STATIC_DIR / "index.html"))
else:
    @app.get("/", include_in_schema=False)
    def root_status() -> dict[str, str]:
        """Return API readiness metadata when compiled frontend assets are not bundled."""
        return {"service": "ClearAir AI India", "status": "ok", "health": "/api/v1/health"}
