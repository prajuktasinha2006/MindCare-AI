import uuid
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..auth import get_current_user
from ..database import get_db
from ..models import User, UserWellnessState, WellnessActivity

router = APIRouter(prefix="/api/wellness", tags=["wellness"])


@router.get("")
def list_wellness(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    activities = db.query(WellnessActivity).order_by(WellnessActivity.sort_order.asc()).all()
    states = (
        db.query(UserWellnessState)
        .filter(UserWellnessState.user_id == current_user.id)
        .all()
    )
    completed_ids = [s.activity_id for s in states if s.is_completed]
    saved_ids = [s.activity_id for s in states if s.is_saved]

    return {
        "activities": [
            {
                "id": a.id,
                "title": a.title,
                "category": a.category,
                "duration": a.duration,
                "moods": a.moods or [],
                "description": a.description,
                "actionType": a.action_type,
                "actionTarget": a.action_target,
                "actionLabel": a.action_label,
            }
            for a in activities
        ],
        "completedIds": completed_ids,
        "savedIds": saved_ids,
    }


def _get_or_create_state(db: Session, user_id: str, activity_id: str) -> UserWellnessState:
    activity = db.query(WellnessActivity).filter(WellnessActivity.id == activity_id).first()
    if not activity:
        raise HTTPException(status_code=404, detail="Wellness activity not found")
    state = (
        db.query(UserWellnessState)
        .filter(
            UserWellnessState.user_id == user_id,
            UserWellnessState.activity_id == activity_id,
        )
        .first()
    )
    if not state:
        state = UserWellnessState(
            id=f"ws-{uuid.uuid4().hex[:10]}",
            user_id=user_id,
            activity_id=activity_id,
            is_completed=False,
            is_saved=False,
        )
        db.add(state)
    return state


@router.post("/{activity_id}/toggle-complete")
def toggle_complete(
    activity_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    state = _get_or_create_state(db, current_user.id, activity_id)
    state.is_completed = not state.is_completed
    db.commit()
    return {"activityId": activity_id, "isCompleted": state.is_completed}


@router.post("/{activity_id}/toggle-save")
def toggle_save(
    activity_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    state = _get_or_create_state(db, current_user.id, activity_id)
    state.is_saved = not state.is_saved
    db.commit()
    return {"activityId": activity_id, "isSaved": state.is_saved}
