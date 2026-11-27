"""FastAPI application entrypoint for ClearAir AI India."""

from contextlib import asynccontextmanager

from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware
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


@asynccontextmanager
async def lifespan(_app: FastAPI):
    if settings.app_env == "production" and "change-in-prod" in settings.jwt_secret_key:
        raise RuntimeError("Insecure default JWT_SECRET_KEY detected in production environment.")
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
