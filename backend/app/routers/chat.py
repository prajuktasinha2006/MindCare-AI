from datetime import datetime, timezone
import uuid
from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..auth import get_current_user
from ..database import get_db
from ..models import ChatMessage, User
from ..schemas import ChatMessageOut, ChatSendRequest
from ..seed import build_welcome_message
from ..services.ai_service import generate_chat_reply

router = APIRouter(prefix="/api/chat", tags=["chat"])


def _msg_out(m: ChatMessage) -> ChatMessageOut:
    return ChatMessageOut(
        id=m.id,
        sender=m.sender,
        text=m.text,
        isDemoLabel=m.is_demo_label,
        isCrisisAlert=m.is_crisis_alert,
        actions=m.actions or [],
        suggestions=m.suggestions or [],
        createdAt=m.created_at,
    )


@router.get("", response_model=List[ChatMessageOut])
def list_chat_messages(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rows = (
        db.query(ChatMessage)
        .filter(ChatMessage.user_id == current_user.id)
        .order_by(ChatMessage.created_at.asc())
        .all()
    )
    if not rows:
        welcome = build_welcome_message(current_user.id, current_user.name.split()[0])
        db.add(welcome)
        db.commit()
        db.refresh(welcome)
        rows = [welcome]
    return [_msg_out(m) for m in rows]


@router.post("", response_model=List[ChatMessageOut])
def send_chat_message(
    payload: ChatSendRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    clean_text = payload.text.strip()
    history_rows = (
        db.query(ChatMessage)
        .filter(ChatMessage.user_id == current_user.id)
        .order_by(ChatMessage.created_at.asc())
        .all()
    )
    recent_history = [{"sender": r.sender, "text": r.text} for r in history_rows[-6:]]

    now = datetime.now(timezone.utc)
    user_msg = ChatMessage(
        id=f"u-{uuid.uuid4().hex[:10]}",
        user_id=current_user.id,
        sender="user",
        text=clean_text,
        is_demo_label=False,
        is_crisis_alert=False,
        actions=[],
        suggestions=[],
        created_at=now,
    )
    db.add(user_msg)

    reply_data = generate_chat_reply(clean_text, recent_history)
    bot_msg = ChatMessage(
        id=f"b-{uuid.uuid4().hex[:10]}",
        user_id=current_user.id,
        sender="bot",
        text=reply_data["text"],
        is_demo_label=reply_data["is_demo_label"],
        is_crisis_alert=reply_data["is_crisis_alert"],
        actions=reply_data.get("actions", []),
        suggestions=reply_data.get("suggestions", []),
        created_at=datetime.now(timezone.utc),
    )
    db.add(bot_msg)
    db.commit()
    db.refresh(user_msg)
    db.refresh(bot_msg)
    return [_msg_out(user_msg), _msg_out(bot_msg)]


@router.delete("", response_model=List[ChatMessageOut])
def reset_chat(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    db.query(ChatMessage).filter(ChatMessage.user_id == current_user.id).delete()
    welcome = build_welcome_message(current_user.id, current_user.name.split()[0])
    db.add(welcome)
    db.commit()
    db.refresh(welcome)
    return [_msg_out(welcome)]
