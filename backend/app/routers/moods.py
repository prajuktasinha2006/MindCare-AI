import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..auth import get_current_user
from ..database import get_db
from ..models import MoodEntry, User
from ..schemas import MoodCreate, MoodOut

router = APIRouter(prefix="/api/moods", tags=["moods"])


def _mood_out(m: MoodEntry) -> MoodOut:
    return MoodOut(
        id=m.id,
        moodId=m.mood_id,
        intensity=m.intensity,
        tags=m.tags or [],
        note=m.note or "",
        createdAt=m.created_at,
    )


@router.get("", response_model=List[MoodOut])
def list_moods(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rows = (
        db.query(MoodEntry)
        .filter(MoodEntry.user_id == current_user.id)
        .order_by(MoodEntry.created_at.desc())
        .all()
    )
    return [_mood_out(m) for m in rows]


@router.post("", response_model=MoodOut, status_code=status.HTTP_201_CREATED)
def create_mood(
    payload: MoodCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    entry = MoodEntry(
        id=f"mood-{uuid.uuid4().hex[:10]}",
        user_id=current_user.id,
        mood_id=payload.moodId,
        intensity=payload.intensity,
        tags=payload.tags,
        note=payload.note.strip(),
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return _mood_out(entry)


@router.delete("/{mood_id}")
def delete_mood(
    mood_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    entry = (
        db.query(MoodEntry)
        .filter(MoodEntry.id == mood_id, MoodEntry.user_id == current_user.id)
        .first()
    )
    if not entry:
        raise HTTPException(status_code=404, detail="Mood entry not found")
    db.delete(entry)
    db.commit()
    return {"ok": True}
