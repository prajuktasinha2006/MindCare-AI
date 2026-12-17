import uuid
import httpx
from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import Response
from sqlalchemy.orm import Session

from ..auth import get_current_user
from ..database import get_db
from ..models import GameSession, User
from ..schemas import GameSessionCreate, GameSessionOut
from ..services.games_service import fetch_emoji_chaos_deck, fetch_find_difference_levels, fetch_mood_music

router = APIRouter(prefix="/api/games", tags=["games"])


def _session_out(s: GameSession) -> GameSessionOut:
    return GameSessionOut(
        id=s.id,
        gameId=s.game_id,
        level=s.level,
        score=s.score,
        moves=s.moves,
        durationSeconds=s.duration_seconds,
        completed=s.completed,
        createdAt=s.created_at,
    )


@router.get("/find-difference/levels")
def get_find_difference_levels(current_user: User = Depends(get_current_user)):
    return fetch_find_difference_levels()


@router.get("/emoji-chaos/deck")
def get_emoji_chaos_deck(
    level: int = Query(default=1, ge=1, le=3),
    current_user: User = Depends(get_current_user),
):
    return fetch_emoji_chaos_deck(level)


@router.get("/music")
def get_mood_music(
    mood: str = Query(default="calm"),
    current_user: User = Depends(get_current_user),
):
    return fetch_mood_music(mood)


@router.get("/music/stream")
def stream_freesound_preview(url: str = Query(...)):
    if not (url.startswith("https://cdn.freesound.org/") or url.startswith("https://freesound.org/")):
        raise HTTPException(status_code=400, detail="Invalid audio source URL")
    try:
        with httpx.Client(timeout=20.0, follow_redirects=True) as client:
            res = client.get(url)
            if res.status_code != 200:
                raise HTTPException(status_code=502, detail="Could not fetch audio preview")
            content_type = res.headers.get("content-type", "audio/mpeg")
            return Response(
                content=res.content,
                media_type=content_type,
                headers={"Accept-Ranges": "bytes", "Cache-Control": "public, max-age=3600"},
            )
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=502, detail="Audio stream unavailable")


@router.get("/history")
def get_game_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rows = (
        db.query(GameSession)
        .filter(GameSession.user_id == current_user.id)
        .order_by(GameSession.created_at.desc())
        .limit(30)
        .all()
    )

    highest = {"bubble": 0, "difference": 0, "emoji": 0}
    for r in rows:
        if r.completed and r.level > highest.get(r.game_id, 0):
            highest[r.game_id] = r.level

    return {
        "sessions": [_session_out(r) for r in rows],
        "highestCompletedLevels": highest,
    }


@router.post("/sessions", response_model=GameSessionOut, status_code=status.HTTP_201_CREATED)
def save_game_session(
    payload: GameSessionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    session = GameSession(
        id=f"game-{uuid.uuid4().hex[:10]}",
        user_id=current_user.id,
        game_id=payload.gameId,
        level=payload.level,
        score=payload.score,
        moves=payload.moves,
        duration_seconds=payload.durationSeconds,
        completed=payload.completed,
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    return _session_out(session)
