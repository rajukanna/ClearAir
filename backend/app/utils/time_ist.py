"""Indian Standard Time (IST, UTC+5:30) datetime and freshness utilities."""

from datetime import datetime, timedelta, timezone

IST = timezone(timedelta(hours=5, minutes=30), name="IST")


def now_ist() -> datetime:
    """Return current timezone-aware datetime in IST (UTC+5:30)."""
    return datetime.now(IST)


def to_ist(dt: datetime | None) -> datetime:
    """Convert any datetime (naive treated as UTC) to IST."""
    if dt is None:
        return now_ist()
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(IST)


def format_ist_iso(dt: datetime | None = None) -> str:
    """Format datetime as ISO-8601 string in IST."""
    return to_ist(dt).isoformat()


def format_ist_display(dt: datetime | None = None) -> str:
    """Human-readable IST timestamp e.g. '26 Nov 2026, 05:30 PM IST'."""
    return to_ist(dt).strftime("%d %b %Y, %I:%M %p IST")


def compute_freshness_label(updated_at: datetime | None) -> tuple[str, int]:
    """Return (freshness_status, age_minutes) relative to current IST time."""
    if updated_at is None:
        return "stale", 999
    delta = now_ist() - to_ist(updated_at)
    age_minutes = max(0, int(delta.total_seconds() // 60))
    if age_minutes <= 30:
        return "fresh", age_minutes
    if age_minutes <= 120:
        return "recent", age_minutes
    return "stale", age_minutes
