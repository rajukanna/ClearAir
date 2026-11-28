"""Indian Community Hub with city communities, challenges, safe UGC, and moderation/reporting."""

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.middleware.deps import get_current_user, get_optional_user
from app.models import CommunityPost, CommunityReport, User
from app.schemas import CommunityPostCreate, CommunityReportCreate
from app.utils.indian_data import CITY_BY_ID, get_city_or_404
from app.utils.security import sanitize_required_text
from app.utils.time_ist import format_ist_display

router = APIRouter(prefix="/community", tags=["Indian Community Hub"])

_SEED_POSTS: list[dict] = [
    {
        "city_id": "delhi",
        "author_name": "RWA Clean Air Collective, Dwarka",
        "category": "apartment_challenge",
        "title": "No-Idling & Wet-Sweeping Drive Across 12 Housing Societies",
        "content": "Our apartment societies switched morning driveway sweeping to wet water-sprayed cleaning and placed 'Switch Off Engine at Gate' boards for delivery & school vans.",
        "likes_count": 24,
    },
    {
        "city_id": "hyderabad",
        "author_name": "Secunderabad Eco-Schools Network",
        "category": "school",
        "title": "Student Carpool & Metro Friday Challenge",
        "content": "Over 140 high-school families across Madhapur and Secunderabad are pairing up for shared commutes and reading daily CPCB AQI readings in morning assembly.",
        "likes_count": 19,
    },
    {
        "city_id": "bengaluru",
        "author_name": "Indiranagar Lake & Tree Care Volunteers",
        "category": "plantation",
        "title": "Native Urban Canopy & Dust Buffer Plantation",
        "content": "Planting native Pongamia, Neem, and Honge saplings along dusty arterial walkways alongside regular watering schedules with resident volunteers.",
        "likes_count": 31,
    },
    {
        "city_id": "mumbai",
        "author_name": "Bandra Clean Streets Initiative",
        "category": "cleanliness",
        "title": "Zero Leaf-Burning & Construction Cover Awareness",
        "content": "Residents partnered with ward sweepers to compost dry garden leaves instead of burning piles and requested green shade-net covers on renovation sites.",
        "likes_count": 16,
    },
    {
        "city_id": "patna",
        "author_name": "Kankarbagh Youth Clean-Air Club",
        "category": "awareness",
        "title": "Free N95 Distribution & Smog Checkpoints for Street Vendors",
        "content": "Student volunteers shared simple Hindi infographics on wet mopping, avoiding coal/plastic fires, and checking CPCB advisories during Poor AQI mornings.",
        "likes_count": 22,
    },
]

_MODERATION_BLOCKLIST = ("spam", "scam", "http://", "https://bit.ly")


def ensure_seed_community_posts(db: Session) -> None:
    """Populate starter community posts when the database table is empty."""
    if db.query(CommunityPost).count() == 0:
        for item in _SEED_POSTS:
            db.add(CommunityPost(**item))
        db.commit()


def _serialize_post(post: CommunityPost) -> dict:
    """Serialize a CommunityPost ORM record into the public API response shape."""
    return {
        "id": post.id,
        "city_id": post.city_id,
        "city_name": CITY_BY_ID.get(post.city_id, {}).get("city", post.city_id),
        "author_name": post.author_name,
        "category": post.category,
        "title": post.title,
        "content": post.content,
        "likes_count": post.likes_count,
        "created_display_ist": format_ist_display(post.created_at),
    }


@router.get("/posts")
def list_community_posts(
    city_id: str | None = Query(default=None),
    category: str | None = Query(default=None),
    db: Session = Depends(get_db),
) -> dict:
    """List published Indian community initiatives filtered optionally by city or category."""
    ensure_seed_community_posts(db)
    query = db.query(CommunityPost).filter(CommunityPost.status == "published")
    if city_id and city_id != "all":
        query = query.filter(CommunityPost.city_id == city_id)
    if category and category != "all":
        query = query.filter(CommunityPost.category == category)

    posts = query.order_by(CommunityPost.created_at.desc()).limit(50).all()
    return {"count": len(posts), "posts": [_serialize_post(p) for p in posts]}


@router.post("/posts", status_code=status.HTTP_201_CREATED)
def create_community_post(
    payload: CommunityPostCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    """Create a sanitized community clean-air drive post after automated moderation checks."""
    get_city_or_404(payload.city_id)

    clean_title = sanitize_required_text(payload.title, "Title", min_length=4, max_length=160)
    clean_content = sanitize_required_text(payload.content, "Content", min_length=10, max_length=1500)

    combined_lower = f"{clean_title} {clean_content}".lower()
    if any(bad in combined_lower for bad in _MODERATION_BLOCKLIST):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Post triggered automated safety moderation (prohibited links or spam keywords).",
        )

    post = CommunityPost(
        city_id=payload.city_id,
        user_id=current_user.id,
        author_name=sanitize_required_text(payload.author_name or current_user.full_name, "Author name", min_length=2, max_length=80),
        category=payload.category,
        title=clean_title,
        content=clean_content,
        status="published",
    )
    db.add(post)
    db.commit()
    db.refresh(post)
    return _serialize_post(post)


@router.post("/posts/{post_id}/like")
def like_community_post(post_id: int, db: Session = Depends(get_db)) -> dict:
    """Increment the like counter on a published community post."""
    post = db.query(CommunityPost).filter(CommunityPost.id == post_id, CommunityPost.status == "published").first()
    if not post:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Community post not found.")
    post.likes_count += 1
    db.commit()
    return {"id": post.id, "likes_count": post.likes_count}


@router.post("/posts/{post_id}/report", status_code=status.HTTP_201_CREATED)
def report_community_post(
    post_id: int,
    payload: CommunityReportCreate,
    current_user: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
) -> dict:
    post = db.get(CommunityPost, post_id)
    if not post:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Post not found.")

    report = CommunityReport(
        post_id=post_id,
        reporter_user_id=current_user.id if current_user else None,
        reason=sanitize_required_text(payload.reason, "Report reason", min_length=5, max_length=255),
    )
    db.add(report)
    db.flush()

    report_count = db.query(CommunityReport).filter(CommunityReport.post_id == post_id).count()
    if report_count >= 2:
        post.status = "flagged"

    db.commit()
    return {
        "reported": True,
        "post_id": post_id,
        "moderation_status": post.status,
        "message": "Thank you. Our moderation queue has recorded your report.",
    }
