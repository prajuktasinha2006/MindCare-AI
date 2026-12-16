from datetime import datetime, timedelta, timezone
import uuid
from sqlalchemy.orm import Session

from .auth import hash_password
from .models import (
    ChatMessage,
    CrisisHelpline,
    DailyPlan,
    DailyPlanItem,
    JournalEntry,
    MoodEntry,
    User,
    WellnessActivity,
)

DEMO_USER_ID = "demo-user"
DEMO_EMAIL = "demo@mindcare.ai"

SEED_WELLNESS_ACTIVITIES = [
    {
        "id": "w1",
        "title": "2-Minute Breathing & Calm Space",
        "category": "Mindfulness",
        "duration": "2 min",
        "moods": ["anxious", "overwhelmed", "okay"],
        "description": "Slow your breathing rhythm with our interactive Calm Space breathing circle or relaxation timer.",
        "action_type": "route",
        "action_target": "/calm",
        "action_label": "Open Calm Space",
        "sort_order": 1,
    },
    {
        "id": "w2",
        "title": "Write in My Private Journal",
        "category": "Reflection",
        "duration": "5 min",
        "moods": ["anxious", "overwhelmed", "low"],
        "description": "Put swirling thoughts onto a private writing page with optional reflective questions.",
        "action_type": "route",
        "action_target": "/journal",
        "action_label": "Open Private Journal",
        "sort_order": 2,
    },
    {
        "id": "w3",
        "title": "5-4-3-2-1 Sensory Grounding",
        "category": "Grounding",
        "duration": "3 min",
        "moods": ["anxious", "overwhelmed"],
        "description": "Reconnect with your surroundings using sight, touch, sound, smell, and taste.",
        "action_type": "route",
        "action_target": "/calm",
        "action_label": "Start in Calm Space",
        "sort_order": 3,
    },
    {
        "id": "w4",
        "title": "Hydrate & Unclench Jaw",
        "category": "Body Care",
        "duration": "1 min",
        "moods": ["okay", "low", "anxious", "overwhelmed", "calm"],
        "description": "Unclench your jaw, relax your hands, and drink a full glass of water.",
        "action_type": "self",
        "action_target": None,
        "action_label": "Mark Practiced",
        "sort_order": 4,
    },
    {
        "id": "w5",
        "title": "10-Minute Sunlight & Step Break",
        "category": "Movement",
        "duration": "10 min",
        "moods": ["low", "okay", "calm", "radiant"],
        "description": "Step away from screens for a gentle walk or stretch near natural light.",
        "action_type": "self",
        "action_target": None,
        "action_label": "Mark Practiced",
        "sort_order": 5,
    },
    {
        "id": "w6",
        "title": "Share a Kind Check-In Text",
        "category": "Connection",
        "duration": "2 min",
        "moods": ["low", "radiant", "calm"],
        "description": "Send a short message to a friend, sibling, or mentor. Connection softens feelings of isolation.",
        "action_type": "self",
        "action_target": None,
        "action_label": "Mark Practiced",
        "sort_order": 6,
    },
    {
        "id": "w7",
        "title": "Screen-Free Wind-Down Cue",
        "category": "Sleep",
        "duration": "15 min",
        "moods": ["anxious", "overwhelmed", "calm"],
        "description": "Dim bright lights 30 minutes before bed and swap doom-scrolling for calm music or reading.",
        "action_type": "self",
        "action_target": None,
        "action_label": "Mark Practiced",
        "sort_order": 7,
    },
    {
        "id": "w8",
        "title": "Log One Small Win Today",
        "category": "Gratitude",
        "duration": "2 min",
        "moods": ["radiant", "calm", "okay"],
        "description": "Record a bright moment or small win in your Daily Mood Tracker so you can look back on it later.",
        "action_type": "route",
        "action_target": "/mood",
        "action_label": "Log in Mood Tracker",
        "sort_order": 8,
    },
]

SEED_HELPLINES = [
    {
        "id": "in-telemanas",
        "region": "India • Primary 24/7 Helpline",
        "name": "Tele-MANAS (Govt. of India)",
        "contact": "14416  •  1-800-891-4416",
        "numbers": [
            {"label": "14416", "value": "14416", "tel": "14416"},
            {"label": "1-800-891-4416", "value": "1-800-891-4416", "tel": "18008914416"},
        ],
        "copy_value": "14416",
        "tel": "14416",
        "url": "https://telemanas.mohfw.gov.in/",
        "description": "24/7 Toll-Free Multilingual Mental Health Support across India",
        "is_primary_india": True,
        "sort_order": 1,
    },
    {
        "id": "in-vandrevala",
        "region": "India • Primary 24/7 Helpline",
        "name": "Vandrevala Foundation Helpline",
        "contact": "+91 9999 666 555",
        "numbers": [
            {"label": "+91 9999 666 555", "value": "+91 9999 666 555", "tel": "+919999666555"},
        ],
        "copy_value": "+91 9999 666 555",
        "tel": "+919999666555",
        "url": "https://www.vandrevalafoundation.com/",
        "description": "24/7 Free & Confidential Crisis Counseling & Emotional Support",
        "is_primary_india": True,
        "sort_order": 2,
    },
    {
        "id": "intl",
        "region": "Worldwide Directory",
        "name": "Find A Helpline (International)",
        "contact": "findahelpline.com",
        "numbers": [],
        "copy_value": "https://findahelpline.com/",
        "tel": None,
        "url": "https://findahelpline.com/",
        "description": "Verified Free & Confidential Crisis Lines in 130+ Countries",
        "is_primary_india": False,
        "sort_order": 3,
    },
    {
        "id": "in-kiran",
        "region": "India",
        "name": "Kiran Mental Health Helpline",
        "contact": "1800-599-0019",
        "numbers": [],
        "copy_value": "1800-599-0019",
        "tel": "18005990019",
        "url": None,
        "description": "24/7 Toll-Free Mental Health Support (Ministry of Social Justice)",
        "is_primary_india": False,
        "sort_order": 4,
    },
    {
        "id": "us-988",
        "region": "United States & Canada",
        "name": "988 Suicide & Crisis Lifeline",
        "contact": "988",
        "numbers": [],
        "copy_value": "988",
        "tel": "988",
        "url": "https://988lifeline.org/",
        "description": "Call or Text 24/7 (Free & Confidential)",
        "is_primary_india": False,
        "sort_order": 5,
    },
    {
        "id": "uk-samaritans",
        "region": "United Kingdom",
        "name": "Samaritans / NHS Mental Health",
        "contact": "116 123 (or NHS 111)",
        "numbers": [],
        "copy_value": "116123",
        "tel": "116123",
        "url": "https://www.samaritans.org/",
        "description": "24/7 Listening & Urgent Care Guidance",
        "is_primary_india": False,
        "sort_order": 6,
    },
]


def build_welcome_message(user_id: str, first_name: str) -> ChatMessage:
    return ChatMessage(
        id=f"welcome-{uuid.uuid4().hex[:10]}",
        user_id=user_id,
        sender="bot",
        is_demo_label=True,
        is_crisis_alert=False,
        text=(
            f"Hi {first_name}. I'm MindCare AI's supportive reflection companion. "
            "I can listen, share calming grounding steps, and point you toward helpful resources, "
            "though I cannot diagnose medical or mental health conditions. How are things feeling today?"
        ),
        actions=[],
        suggestions=["I feel overwhelmed today", "Help me calm down", "Trouble sleeping lately"],
        created_at=datetime.now(timezone.utc),
    )


def seed_7day_moods_and_journals(db: Session, user_id: str, include_30_day: bool = False) -> None:
    now = datetime.now(timezone.utc)
    seven_moods = [
        ("radiant", 5, ["Quiet Time", "Movement"], "Started the morning with stretching and felt focused and hopeful.", 0.1),
        ("calm", 4, ["Sleep", "Quiet Time"], "Slept well and took 10 minutes with tea before checking messages.", 1.1),
        ("anxious", 4, ["Study / Exams"], "Felt tense before my project presentation, and taking a slow break helped.", 2.1),
        ("okay", 3, ["Work", "Movement"], "Busy afternoon; an evening walk cleared my head a bit.", 3.1),
        ("radiant", 5, ["Family & Friends", "Movement"], "Had a genuinely warm call with my sister and finished my tasks early.", 4.1),
        ("low", 2, ["Sleep", "Study / Exams"], "Stayed up too late revising and woke up sluggish.", 5.1),
        ("calm", 4, ["Quiet Time", "Health"], "Took a slow Sunday afternoon away from screens to recharge.", 6.1),
    ]
    extra_moods = [
        ("anxious", 4, ["Study / Exams", "Sleep"], "Midterm prep week felt tight on time.", 9.2),
        ("calm", 4, ["Movement", "Family & Friends"], "Weekend walk with friends lifted my energy.", 12.4),
        ("overwhelmed", 4, ["Study / Exams", "Work"], "Too many deadlines stacked in one afternoon.", 16.3),
        ("okay", 3, ["Work"], "Steady workday after catching up on sleep.", 20.1),
        ("radiant", 5, ["Quiet Time", "Movement"], "Great morning routine and zero afternoon rush.", 24.5),
    ]

    rows = seven_moods + (extra_moods if include_30_day else [])
    db.query(MoodEntry).filter(MoodEntry.user_id == user_id).delete()
    for mood_id, intensity, tags, note, days_ago in rows:
        db.add(
            MoodEntry(
                id=f"mood-{uuid.uuid4().hex[:10]}",
                user_id=user_id,
                mood_id=mood_id,
                intensity=intensity,
                tags=tags,
                note=note,
                created_at=now - timedelta(days=days_ago),
            )
        )

    db.query(JournalEntry).filter(JournalEntry.user_id == user_id).delete()
    journals = [
        (
            "Giving myself permission to pause",
            "calm",
            ["Quiet Time", "Sleep"],
            "Noticing how much calmer my evenings feel when I step away from notifications for 20 minutes before bed. Progress does not have to be dramatic to count.",
            0.4,
        ),
        (
            "Handling study pressure one block at a time",
            "anxious",
            ["Study / Exams", "Family & Friends"],
            "Deadlines felt heavy on Tuesday, so I asked a classmate for help instead of bottling it up. Breaking work into small 20-minute blocks made starting much easier.",
            2.3,
        ),
    ]
    for title, mood_id, tags, content, days_ago in journals:
        ts = now - timedelta(days=days_ago)
        db.add(
            JournalEntry(
                id=f"journal-{uuid.uuid4().hex[:10]}",
                user_id=user_id,
                title=title,
                mood_id=mood_id,
                tags=tags,
                content=content,
                created_at=ts,
                updated_at=ts,
            )
        )
    db.commit()


def ensure_default_plan_for_user(db: Session, user_id: str) -> DailyPlan:
    existing = db.query(DailyPlan).filter(DailyPlan.user_id == user_id).first()
    if existing:
        return existing

    plan = DailyPlan(
        id=f"plan-{uuid.uuid4().hex[:10]}",
        user_id=user_id,
        mood_id="calm",
        goals=["stress", "mindfulness"],
        preferences=["quiet"],
        variant_seed=0,
    )
    db.add(plan)
    db.flush()

    starter_items = [
        ("Short mindfulness breathing break", "Mindfulness", "3 min", "/calm", "Open Calm Space"),
        ("Write one honest journal paragraph", "Journaling", "5 min", "/journal", "Open Private Journal"),
        ("Screen-free relaxation timer", "Relaxation", "5 min", "/calm", "Start Timer"),
        ("Step away from work or studies for water & stretch", "Study / Work Break", "5 min", None, None),
        ("Spend 15 minutes on an enjoyable hobby or music", "Enjoyable Activity", "15 min", None, None),
    ]
    for idx, (title, cat, dur, route, route_label) in enumerate(starter_items):
        db.add(
            DailyPlanItem(
                id=f"planitem-{uuid.uuid4().hex[:10]}",
                plan_id=plan.id,
                title=title,
                category=cat,
                duration=dur,
                completed=False,
                is_custom=False,
                route=route,
                route_label=route_label,
                sort_order=idx,
            )
        )
    db.commit()
    db.refresh(plan)
    return plan


def seed_database(db: Session) -> None:
    """Seed reference wellness activities, crisis helplines, and the demo user."""
    for act in SEED_WELLNESS_ACTIVITIES:
        existing = db.query(WellnessActivity).filter(WellnessActivity.id == act["id"]).first()
        if not existing:
            db.add(WellnessActivity(**act))

    for hl in SEED_HELPLINES:
        existing = db.query(CrisisHelpline).filter(CrisisHelpline.id == hl["id"]).first()
        if not existing:
            db.add(CrisisHelpline(**hl))

    demo_user = db.query(User).filter(User.id == DEMO_USER_ID).first()
    if not demo_user:
        demo_user = User(
            id=DEMO_USER_ID,
            name="Alex Rivera",
            email=DEMO_EMAIL,
            password_hash=hash_password("demo1234"),
            is_demo=True,
        )
        db.add(demo_user)
        db.commit()
        seed_7day_moods_and_journals(db, DEMO_USER_ID, include_30_day=False)
        db.add(build_welcome_message(DEMO_USER_ID, "Alex"))
        ensure_default_plan_for_user(db, DEMO_USER_ID)

    db.commit()
