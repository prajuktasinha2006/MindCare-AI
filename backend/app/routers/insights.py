from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from ..auth import get_current_user
from ..database import get_db
from ..models import MoodEntry, User
from ..services.insights_service import compute_emotional_insights

router = APIRouter(prefix="/api/insights", tags=["insights"])


@router.get("")
def get_insights(
    days: int = Query(default=7, ge=7, le=30),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rows = (
        db.query(MoodEntry)
        .filter(MoodEntry.user_id == current_user.id)
        .order_by(MoodEntry.created_at.desc())
        .all()
    )
    return compute_emotional_insights(rows, window_days=days)
