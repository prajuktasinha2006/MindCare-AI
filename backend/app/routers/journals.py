from datetime import datetime, timezone
import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..auth import get_current_user
from ..database import get_db
from ..models import JournalEntry, User
from ..schemas import (
    JournalCreate,
    JournalOut,
    JournalSummaryRequest,
    JournalUpdate,
    ReflectiveQuestionsRequest,
)
from ..services.ai_service import generate_journal_questions, summarize_journal_entry

router = APIRouter(prefix="/api/journals", tags=["journals"])


def _journal_out(j: JournalEntry) -> JournalOut:
    return JournalOut(
        id=j.id,
        title=j.title,
        moodId=j.mood_id or "",
        tags=j.tags or [],
        content=j.content,
        createdAt=j.created_at,
        updatedAt=j.updated_at,
    )


@router.get("", response_model=List[JournalOut])
def list_journals(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rows = (
        db.query(JournalEntry)
        .filter(JournalEntry.user_id == current_user.id)
        .order_by(JournalEntry.created_at.desc())
        .all()
    )
    return [_journal_out(j) for j in rows]


@router.post("", response_model=JournalOut, status_code=status.HTTP_201_CREATED)
def create_journal(
    payload: JournalCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    entry = JournalEntry(
        id=f"journal-{uuid.uuid4().hex[:10]}",
        user_id=current_user.id,
        title=payload.title.strip() or "Untitled Reflection",
        mood_id=payload.moodId or "",
        tags=payload.tags,
        content=payload.content.strip(),
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return _journal_out(entry)


@router.put("/{journal_id}", response_model=JournalOut)
def update_journal(
    journal_id: str,
    payload: JournalUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    entry = (
        db.query(JournalEntry)
        .filter(JournalEntry.id == journal_id, JournalEntry.user_id == current_user.id)
        .first()
    )
    if not entry:
        raise HTTPException(status_code=404, detail="Journal entry not found")

    if payload.title is not None:
        entry.title = payload.title.strip() or "Untitled Reflection"
    if payload.moodId is not None:
        entry.mood_id = payload.moodId
    if payload.tags is not None:
        entry.tags = payload.tags
    if payload.content is not None:
        entry.content = payload.content.strip()
    entry.updated_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(entry)
    return _journal_out(entry)


@router.delete("/{journal_id}")
def delete_journal(
    journal_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    entry = (
        db.query(JournalEntry)
        .filter(JournalEntry.id == journal_id, JournalEntry.user_id == current_user.id)
        .first()
    )
    if not entry:
        raise HTTPException(status_code=404, detail="Journal entry not found")
    db.delete(entry)
    db.commit()
    return {"ok": True}


@router.post("/reflective-questions")
def reflective_questions(
    payload: ReflectiveQuestionsRequest,
    current_user: User = Depends(get_current_user),
):
    return generate_journal_questions(
        content=payload.content,
        mood_id=payload.moodId,
        tags=payload.tags,
        consent=payload.consent,
    )


@router.post("/{journal_id}/summarize")
def summarize_journal(
    journal_id: str,
    payload: JournalSummaryRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    entry = (
        db.query(JournalEntry)
        .filter(JournalEntry.id == journal_id, JournalEntry.user_id == current_user.id)
        .first()
    )
    if not entry:
        raise HTTPException(status_code=404, detail="Journal entry not found")

    return summarize_journal_entry(
        title=entry.title,
        content=entry.content,
        mood_id=entry.mood_id,
        tags=entry.tags or [],
        consent=payload.consent,
    )
