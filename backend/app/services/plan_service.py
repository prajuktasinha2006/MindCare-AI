from typing import List

PLAN_LIBRARY = [
    {
        "title": "Short mindfulness breathing break",
        "category": "Mindfulness",
        "duration": "3 min",
        "moods": ["anxious", "overwhelmed", "okay", "calm"],
        "goals": ["stress", "mindfulness", "sleep"],
        "prefs": ["quiet"],
        "route": "/calm",
        "route_label": "Open Calm Space",
    },
    {
        "title": "Write one honest journal paragraph",
        "category": "Journaling",
        "duration": "5 min",
        "moods": ["anxious", "overwhelmed", "low", "okay", "radiant"],
        "goals": ["stress", "mindfulness", "study_work"],
        "prefs": ["writing", "quiet"],
        "route": "/journal",
        "route_label": "Open Private Journal",
    },
    {
        "title": "Screen-free relaxation timer",
        "category": "Relaxation",
        "duration": "5 min",
        "moods": ["anxious", "overwhelmed", "low", "calm"],
        "goals": ["sleep", "stress", "mindfulness"],
        "prefs": ["quiet"],
        "route": "/calm",
        "route_label": "Start Timer",
    },
    {
        "title": "Step away from work or studies for water & stretch",
        "category": "Study / Work Break",
        "duration": "5 min",
        "moods": ["anxious", "overwhelmed", "okay", "low"],
        "goals": ["study_work", "stress"],
        "prefs": ["movement", "quiet"],
        "route": None,
        "route_label": None,
    },
    {
        "title": "Spend 15 minutes on an enjoyable hobby or music",
        "category": "Enjoyable Activity",
        "duration": "15 min",
        "moods": ["low", "okay", "calm", "radiant"],
        "goals": ["joy", "stress"],
        "prefs": ["quiet", "writing"],
        "route": None,
        "route_label": None,
    },
    {
        "title": "5-4-3-2-1 sensory grounding reset",
        "category": "Grounding",
        "duration": "3 min",
        "moods": ["anxious", "overwhelmed"],
        "goals": ["stress", "mindfulness"],
        "prefs": ["quiet"],
        "route": "/calm",
        "route_label": "Try in Calm Space",
    },
    {
        "title": "10-minute daylight walk without notifications",
        "category": "Movement",
        "duration": "10 min",
        "moods": ["low", "okay", "calm", "radiant"],
        "goals": ["sleep", "joy", "study_work"],
        "prefs": ["movement"],
        "route": None,
        "route_label": None,
    },
    {
        "title": "Send a warm check-in message to someone you trust",
        "category": "Connection",
        "duration": "3 min",
        "moods": ["low", "calm", "radiant", "okay"],
        "goals": ["joy", "stress"],
        "prefs": ["connection"],
        "route": None,
        "route_label": None,
    },
    {
        "title": "Dim bright lights 25 minutes before bed",
        "category": "Sleep Wind-Down",
        "duration": "10 min",
        "moods": ["anxious", "overwhelmed", "low", "calm"],
        "goals": ["sleep"],
        "prefs": ["quiet"],
        "route": None,
        "route_label": None,
    },
]


def generate_plan_items(
    mood_id: str,
    goals: List[str],
    preferences: List[str],
    completed_count: int = 0,
    saved_count: int = 0,
    variant_seed: int = 0,
) -> List[dict]:
    scored = []
    n = len(PLAN_LIBRARY)
    for idx, item in enumerate(PLAN_LIBRARY):
        score = 0.0
        if mood_id in item["moods"]:
            score += 3.0
        if any(g in goals for g in item["goals"]):
            score += 2.5
        if any(p in preferences for p in item["prefs"]):
            score += 2.0
        if saved_count > 0 and idx % 2 == 0:
            score += 0.5
        if completed_count > 0 and item["category"] == "Mindfulness":
            score += 0.3
        jitter = ((idx + variant_seed * 3) % n) * 0.15
        scored.append((score + jitter, item))

    scored.sort(key=lambda x: x[0], reverse=True)
    return [pair[1] for pair in scored[:5]]
