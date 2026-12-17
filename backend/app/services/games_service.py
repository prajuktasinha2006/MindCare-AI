import html
import random
from typing import Dict, List
import httpx

from ..config import settings

LOCAL_DIFF_SCENES = [
    {
        "level": 1,
        "title": "Quiet Forest Clearing",
        "imageUrl": "/images/calm-forest.svg",
        "source": "local",
        "differences": [
            {"id": "d1", "xPct": 22, "yPct": 28, "label": "Floating leaf", "emoji": "🍃"},
            {"id": "d2", "xPct": 74, "yPct": 24, "label": "Warm sunbeam", "emoji": "✨"},
            {"id": "d3", "xPct": 52, "yPct": 72, "label": "Wildflower", "emoji": "🌼"},
        ],
    },
    {
        "level": 2,
        "title": "Still Mountain Lake",
        "imageUrl": "/images/calm-lake.svg",
        "source": "local",
        "differences": [
            {"id": "d1", "xPct": 18, "yPct": 24, "label": "Cloud drift", "emoji": "☁️"},
            {"id": "d2", "xPct": 48, "yPct": 34, "label": "Distant bird", "emoji": "🕊️"},
            {"id": "d3", "xPct": 78, "yPct": 68, "label": "Ripple ring", "emoji": "💧"},
            {"id": "d4", "xPct": 30, "yPct": 76, "label": "Smooth pebble", "emoji": "🪨"},
        ],
    },
    {
        "level": 3,
        "title": "Calm Study Desk",
        "imageUrl": "/images/calm-desk.svg",
        "source": "local",
        "differences": [
            {"id": "d1", "xPct": 24, "yPct": 32, "label": "Bookmark", "emoji": "🔖"},
            {"id": "d2", "xPct": 62, "yPct": 42, "label": "Warm tea", "emoji": "🍵"},
            {"id": "d3", "xPct": 80, "yPct": 30, "label": "Small sprout", "emoji": "🌱"},
            {"id": "d4", "xPct": 45, "yPct": 74, "label": "Sticky note", "emoji": "📝"},
            {"id": "d5", "xPct": 16, "yPct": 70, "label": "Pencil", "emoji": "✏️"},
        ],
    },
]

LOCAL_EMOJI_POOL = [
    {"emoji": "🌿", "name": "Herb"},
    {"emoji": "☀️", "name": "Sun"},
    {"emoji": "🌊", "name": "Wave"},
    {"emoji": "🦋", "name": "Butterfly"},
    {"emoji": "🍵", "name": "Tea"},
    {"emoji": "🌸", "name": "Blossom"},
    {"emoji": "🕊️", "name": "Dove"},
    {"emoji": "🌙", "name": "Crescent Moon"},
    {"emoji": "🌻", "name": "Sunflower"},
    {"emoji": "🌈", "name": "Rainbow"},
    {"emoji": "🪷", "name": "Lotus"},
    {"emoji": "⭐", "name": "Star"},
]


def fetch_find_difference_levels() -> Dict:
    levels = [dict(scene) for scene in LOCAL_DIFF_SCENES]
    source = "local"

    if settings.pexels_api_key.strip():
        try:
            with httpx.Client(timeout=8.0) as client:
                res = client.get(
                    "https://api.pexels.com/v1/search",
                    headers={"Authorization": settings.pexels_api_key.strip()},
                    params={"query": "calm nature landscape", "per_page": 3, "orientation": "landscape"},
                )
                if res.status_code == 200:
                    photos = res.json().get("photos", [])
                    if len(photos) >= 3:
                        for idx in range(3):
                            levels[idx]["imageUrl"] = photos[idx]["src"]["medium"]
                            levels[idx]["source"] = "pexels"
                        source = "pexels"
        except Exception:
            pass

    return {"source": source, "levels": levels}


def fetch_emoji_chaos_deck(level: int = 1) -> Dict:
    clamped_level = max(1, min(3, level))
    pairs_needed = {1: 4, 2: 6, 3: 8}[clamped_level]
    chosen: List[Dict] = []
    source = "local"

    try:
        with httpx.Client(timeout=5.0) as client:
            res = client.get("https://emojihub.yurace.pro/api/all/category/smileys-and-people")
            if res.status_code == 200:
                items = res.json()
                valid = []
                seen = set()
                for item in items:
                    codes = item.get("htmlCode") or []
                    if not codes:
                        continue
                    char = html.unescape(codes[0])
                    if char and char not in seen and len(char) <= 4:
                        seen.add(char)
                        valid.append({"emoji": char, "name": item.get("name", "Emoji")})
                if len(valid) >= pairs_needed:
                    chosen = random.sample(valid, pairs_needed)
                    source = "emojihub"
    except Exception:
        pass

    if not chosen:
        chosen = random.sample(LOCAL_EMOJI_POOL, pairs_needed)

    return {
        "level": clamped_level,
        "pairs": pairs_needed,
        "source": source,
        "emojis": chosen,
    }


MOOD_MUSIC_PROFILES = {
    "low": {
        "query": "piano",
        "currentMood": "You are feeling low or heavy right now.",
        "howItHelps": "Gentle, warm acoustic and soft piano melodies can ease emotional heaviness and gradually lift your mood without feeling overwhelming.",
    },
    "overwhelmed": {
        "query": "rain",
        "currentMood": "You are feeling stretched thin or overwhelmed.",
        "howItHelps": "Slow, steady ambient and nature soundscapes help quiet mental noise and give your nervous system room to settle.",
    },
    "anxious": {
        "query": "meditation",
        "currentMood": "You are feeling anxious or restless.",
        "howItHelps": "Smooth, predictable instrumental rhythms help slow racing thoughts and encourage steadier breathing.",
    },
    "okay": {
        "query": "lofi",
        "currentMood": "You are feeling neutral or taking things one step at a time.",
        "howItHelps": "Light, easygoing melodies add gentle warmth to your day and support calm focus.",
    },
    "calm": {
        "query": "acoustic guitar",
        "currentMood": "You are feeling calm and steady.",
        "howItHelps": "Soft, balanced instrumentals help preserve your peaceful headspace and keep stress at bay.",
    },
    "radiant": {
        "query": "happy",
        "currentMood": "You are feeling radiant, hopeful, and energized!",
        "howItHelps": "Bright, uplifting rhythms match your positive energy and help you savor and extend that good mood.",
    },
}


def fetch_mood_music(mood_id: str = "calm") -> Dict:
    profile = MOOD_MUSIC_PROFILES.get(mood_id, MOOD_MUSIC_PROFILES["calm"])
    tracks: List[Dict] = []
    source = "unavailable"

    if settings.freesound_api_key.strip():
        queries_to_try = [profile["query"], "relaxing", "piano"]
        try:
            with httpx.Client(timeout=10.0) as client:
                for q in queries_to_try:
                    res = client.get(
                        "https://freesound.org/apiv2/search/text/",
                        params={
                            "query": q,
                            "fields": "id,name,username,duration,previews",
                            "page_size": 4,
                            "filter": "duration:[10 TO 300]",
                            "token": settings.freesound_api_key.strip(),
                        },
                    )
                    if res.status_code == 200:
                        results = res.json().get("results", [])
                        for item in results:
                            previews = item.get("previews") or {}
                            raw_url = previews.get("preview-hq-mp3") or previews.get("preview-lq-mp3")
                            if raw_url:
                                from urllib.parse import quote
                                tracks.append({
                                    "id": str(item.get("id")),
                                    "title": item.get("name", "Calming Track"),
                                    "artist": item.get("username", "Freesound"),
                                    "duration": round(float(item.get("duration", 0))),
                                    "previewUrl": f"/api/games/music/stream?url={quote(raw_url, safe='')}",
                                })
                        if tracks:
                            source = "freesound"
                            break
        except Exception:
            pass

    return {
        "moodId": mood_id,
        "currentMood": profile["currentMood"],
        "howItHelps": profile["howItHelps"],
        "source": source,
        "tracks": tracks,
    }
