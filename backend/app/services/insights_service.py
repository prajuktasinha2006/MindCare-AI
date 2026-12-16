from datetime import datetime, timedelta, timezone
from typing import List
from ..models import MoodEntry

MOOD_META = {
    "radiant": {"id": "radiant", "emoji": "😄", "label": "Radiant", "score": 5},
    "calm": {"id": "calm", "emoji": "🙂", "label": "Calm", "score": 4},
    "okay": {"id": "okay", "emoji": "😐", "label": "Okay", "score": 3},
    "anxious": {"id": "anxious", "emoji": "😰", "label": "Anxious", "score": 2},
    "low": {"id": "low", "emoji": "😔", "label": "Low", "score": 2},
    "overwhelmed": {"id": "overwhelmed", "emoji": "😣", "label": "Overwhelmed", "score": 1},
}


def compute_emotional_insights(moods: List[MoodEntry], window_days: int = 7) -> dict:
    now = datetime.now(timezone.utc)
    cutoff = now - timedelta(days=window_days)

    in_window = []
    for m in moods:
        ts = m.created_at
        if ts.tzinfo is None:
            ts = ts.replace(tzinfo=timezone.utc)
        if ts >= cutoff:
            in_window.append(m)

    total_count = len(in_window)

    # Mood counts
    mood_counts = []
    for key, meta in MOOD_META.items():
        cnt = sum(1 for m in in_window if m.mood_id == key)
        if cnt > 0:
            mood_counts.append({**meta, "count": cnt})
    mood_counts.sort(key=lambda x: x["count"], reverse=True)

    # Tag correlation stats
    tag_stats = {}
    for entry in in_window:
        meta = MOOD_META.get(entry.mood_id, MOOD_META["okay"])
        is_heavy = meta["score"] <= 2
        is_uplifting = meta["score"] >= 4
        for tag in (entry.tags or []):
            if tag not in tag_stats:
                tag_stats[tag] = {"tag": tag, "total": 0, "heavy": 0, "uplifting": 0}
            tag_stats[tag]["total"] += 1
            if is_heavy:
                tag_stats[tag]["heavy"] += 1
            if is_uplifting:
                tag_stats[tag]["uplifting"] += 1

    ranked_tags = sorted(tag_stats.values(), key=lambda x: x["total"], reverse=True)

    # Timeline buckets
    timeline_buckets = []
    if window_days <= 7:
        for offset in range(6, -1, -1):
            day_dt = (now - timedelta(days=offset)).replace(hour=0, minute=0, second=0, microsecond=0)
            day_end = day_dt + timedelta(days=1)
            day_entries = []
            for m in in_window:
                ts = m.created_at if m.created_at.tzinfo else m.created_at.replace(tzinfo=timezone.utc)
                if day_dt <= ts < day_end:
                    day_entries.append(m)
            avg_score = (
                sum(MOOD_META.get(e.mood_id, MOOD_META["okay"])["score"] for e in day_entries) / len(day_entries)
                if day_entries
                else 0
            )
            latest_emoji = MOOD_META.get(day_entries[0].mood_id, MOOD_META["okay"])["emoji"] if day_entries else "·"
            timeline_buckets.append({
                "label": day_dt.strftime("%a"),
                "subLabel": day_dt.strftime("%b %d").lstrip("0"),
                "count": len(day_entries),
                "avgScore": round(avg_score, 2),
                "emoji": latest_emoji,
            })
    else:
        for w in range(3, -1, -1):
            start_dt = now - timedelta(days=(w + 1) * 7.5)
            end_dt = now - timedelta(days=w * 7.5)
            week_entries = []
            for m in in_window:
                ts = m.created_at if m.created_at.tzinfo else m.created_at.replace(tzinfo=timezone.utc)
                if start_dt <= ts <= end_dt:
                    week_entries.append(m)
            avg_score = (
                sum(MOOD_META.get(e.mood_id, MOOD_META["okay"])["score"] for e in week_entries) / len(week_entries)
                if week_entries
                else 0
            )
            top_emoji = MOOD_META.get(week_entries[0].mood_id, MOOD_META["okay"])["emoji"] if week_entries else "·"
            timeline_buckets.append({
                "label": "This week" if w == 0 else f"{w}w ago",
                "subLabel": f"{len(week_entries)} logs",
                "count": len(week_entries),
                "avgScore": round(avg_score, 2),
                "emoji": top_emoji,
            })

    avg_mood_score = (
        round(sum(MOOD_META.get(m.mood_id, MOOD_META["okay"])["score"] for m in in_window) / total_count, 1)
        if total_count
        else None
    )

    insights = []
    if total_count < 2:
        insights.append({
            "id": "need-more-data",
            "title": "Building your personal baseline",
            "observation": (
                f"You have {total_count} check-in in the past {window_days} days. "
                "Log at least 2 to 3 check-ins with context tags so pattern observations can appear here."
            ),
            "suggestionLabel": "Log a mood check-in",
            "suggestionRoute": "/mood",
            "howGenerated": f"Checked {total_count} PostgreSQL mood entries from the last {window_days} days. No clinical diagnosis is made.",
            "tone": "neutral",
        })
    else:
        top_mood = mood_counts[0]
        heavy_count = sum(1 for m in in_window if MOOD_META.get(m.mood_id, MOOD_META["okay"])["score"] <= 2)
        uplifting_count = sum(1 for m in in_window if MOOD_META.get(m.mood_id, MOOD_META["okay"])["score"] >= 4)

        if heavy_count > uplifting_count and heavy_count >= 2:
            insights.append({
                "id": "recurring-heavy",
                "title": "A heavier stretch shows up in recent logs",
                "observation": (
                    f"Over the last {window_days} days, {heavy_count} of your {total_count} check-ins "
                    f"reflected tense or low moods (most often {top_mood['emoji']} {top_mood['label']}). "
                    "Giving yourself short pauses can help take the edge off."
                ),
                "suggestionLabel": "Open Calm Space",
                "suggestionRoute": "/calm",
                "howGenerated": f"Counted {heavy_count} tense/low check-ins out of {total_count} saved database entries in the last {window_days} days.",
                "tone": "clay",
            })
        else:
            insights.append({
                "id": "recurring-steady",
                "title": f"{top_mood['emoji']} {top_mood['label']} appears most often",
                "observation": (
                    f"Across {total_count} check-ins in the past {window_days} days, {top_mood['label'].lower()} "
                    f"showed up {top_mood['count']} time{'s' if top_mood['count'] > 1 else ''}, "
                    f"with an overall check-in average of {avg_mood_score} / 5."
                ),
                "suggestionLabel": "View My Daily Wellness Plan",
                "suggestionRoute": "/plan",
                "howGenerated": f"Grouped {total_count} saved mood entries in the {window_days}-day window and computed average score ({avg_mood_score}/5).",
                "tone": "sage",
            })

        tag_map = {t["tag"]: t for t in ranked_tags}
        study_tag = tag_map.get("Study / Exams")
        work_tag = tag_map.get("Work")
        sleep_tag = tag_map.get("Sleep")
        movement_tag = tag_map.get("Movement") or tag_map.get("Quiet Time")
        social_tag = tag_map.get("Family & Friends") or tag_map.get("Social Media")

        if study_tag and (study_tag["heavy"] >= 1 or study_tag["total"] >= 2):
            insights.append({
                "id": "tag-studies",
                "title": "Academic pressure is a recurring theme",
                "observation": (
                    f'Your recent check-ins show that academic pressure ("Study / Exams" tagged '
                    f'{study_tag["total"]} time{"s" if study_tag["total"] > 1 else ""}) is a recurring theme. '
                    "Would you like to explore some relaxation and study-break activities?"
                ),
                "suggestionLabel": "Explore Calm Space & breaks",
                "suggestionRoute": "/calm",
                "howGenerated": f'Matched the "Study / Exams" context tag across {study_tag["total"]} entries in your {window_days}-day mood history.',
                "tone": "clay",
            })
        elif work_tag and (work_tag["heavy"] >= 1 or work_tag["total"] >= 2):
            insights.append({
                "id": "tag-work",
                "title": "Work demands keep showing up",
                "observation": (
                    f'"Work" appeared in {work_tag["total"]} check-ins over the past {window_days} days. '
                    "Short boundary breaks and stepping away from screens may help protect your energy."
                ),
                "suggestionLabel": "Adjust My Daily Wellness Plan",
                "suggestionRoute": "/plan",
                "howGenerated": f'Matched the "Work" context tag across {work_tag["total"]} entries in your {window_days}-day mood history.',
                "tone": "clay",
            })

        if sleep_tag and sleep_tag["heavy"] >= 1:
            insights.append({
                "id": "tag-sleep",
                "title": "Sleep and mood seem connected",
                "observation": (
                    f'"Sleep" was tagged alongside heavier moods in {sleep_tag["heavy"]} recent '
                    f'check-in{"s" if sleep_tag["heavy"] > 1 else ""}. Gentle evening wind-down habits '
                    "and a quiet relaxation timer before bed may help."
                ),
                "suggestionLabel": "Try relaxation timer",
                "suggestionRoute": "/calm",
                "howGenerated": f'Correlated the "Sleep" context tag with lower-energy check-ins across {sleep_tag["total"]} entries.',
                "tone": "neutral",
            })

        if movement_tag and movement_tag["uplifting"] >= 1:
            insights.append({
                "id": "tag-uplift",
                "title": f'{movement_tag["tag"]} aligns with steadier moods',
                "observation": (
                    f'Check-ins tagged with "{movement_tag["tag"]}" lined up with calmer or brighter moods '
                    f'{movement_tag["uplifting"]} time{"s" if movement_tag["uplifting"] > 1 else ""}. '
                    "Repeating small doses of this habit is worth keeping in your daily plan."
                ),
                "suggestionLabel": "Add to Daily Wellness Plan",
                "suggestionRoute": "/plan",
                "howGenerated": f'Compared "{movement_tag["tag"]}" occurrences ({movement_tag["total"]}) against calm/radiant mood scores.',
                "tone": "sage",
            })
        elif social_tag and social_tag["total"] >= 1:
            insights.append({
                "id": "tag-social",
                "title": "Social moments are showing up in your week",
                "observation": (
                    f'You tagged "{social_tag["tag"]}" {social_tag["total"]} time{"s" if social_tag["total"] > 1 else ""}. '
                    "Noticing which conversations energize or drain you can help you choose supportive company."
                ),
                "suggestionLabel": "Reflect in Private Journal",
                "suggestionRoute": "/journal",
                "howGenerated": f'Counted "{social_tag["tag"]}" context tags in your saved {window_days}-day check-ins.',
                "tone": "neutral",
            })

    return {
        "windowDays": window_days,
        "totalCount": total_count,
        "avgMoodScore": avg_mood_score,
        "moodCounts": mood_counts,
        "rankedTags": ranked_tags,
        "timelineBuckets": timeline_buckets,
        "insights": insights[:4],
    }
