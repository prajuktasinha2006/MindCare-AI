from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..auth import get_current_user
from ..database import get_db
from ..models import (
    ChatMessage,
    DailyPlan,
    GameSession,
    JournalEntry,
    MoodEntry,
    User,
    UserWellnessState,
)
from ..seed import build_welcome_message, ensure_default_plan_for_user, seed_7day_moods_and_journals

router = APIRouter(prefix="/api/data", tags=["data"])


@router.post("/load-demo")
def load_7day_demo(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    seed_7day_moods_and_journals(db, current_user.id, include_30_day=False)
    return {"ok": True}


@router.post("/load-30day-demo")
def load_30day_demo(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    seed_7day_moods_and_journals(db, current_user.id, include_30_day=True)
    return {"ok": True}


@router.delete("/clear")
def clear_user_data(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    db.query(MoodEntry).filter(MoodEntry.user_id == current_user.id).delete()
    db.query(JournalEntry).filter(JournalEntry.user_id == current_user.id).delete()
    db.query(ChatMessage).filter(ChatMessage.user_id == current_user.id).delete()
    db.query(UserWellnessState).filter(UserWellnessState.user_id == current_user.id).delete()
    db.query(GameSession).filter(GameSession.user_id == current_user.id).delete()

    existing_plan = db.query(DailyPlan).filter(DailyPlan.user_id == current_user.id).first()
    if existing_plan:
        db.delete(existing_plan)

    db.commit()

    db.add(build_welcome_message(current_user.id, current_user.name.split()[0]))
    ensure_default_plan_for_user(db, current_user.id)
    db.commit()
    return {"ok": True}
