import logging
import random
import re
from typing import Dict, List, Optional
import httpx

from ..config import settings

logger = logging.getLogger("mindcare.ai")

CRISIS_KEYWORDS = [
    "suicide",
    "kill myself",
    "end my life",
    "self harm",
    "self-harm",
    "hurt myself",
    "want to die",
    "not worth living",
    "hopeless",
    "give up on life",
]

MOOD_LABELS = {
    "radiant": ("Radiant", 5),
    "calm": ("Calm", 4),
    "okay": ("Okay", 3),
    "anxious": ("Anxious", 2),
    "low": ("Low", 2),
    "overwhelmed": ("Overwhelmed", 1),
}

THEME_RULES = [
    {
        "keywords": ["anxious", "anxiety", "panic", "worried", "worry", "nervous", "racing", "overthinking", "scared"],
        "replies": [
            "It sounds like your mind is carrying a lot of 'what-ifs' right now. You don't have to solve everything in this single minute. Would you like to try our breathing circle or 5-4-3-2-1 grounding in Calm Space?",
            "Feeling tense or on edge can be exhausting. Anxious feelings move in waves: they rise, peak, and soften. Try dropping your shoulders, unclenching your jaw, and taking one slow exhale longer than your inhale.",
        ],
        "actions": [
            {"label": "Open Calm Space", "route": "/calm"},
            {"label": "My Daily Wellness Plan", "route": "/plan"},
        ],
        "suggestions": ["Try Calm Space breathing", "Help me reframe a worry", "Log my mood"],
    },
    {
        "keywords": ["stress", "stressed", "overwhelmed", "exam", "exams", "deadline", "work", "too much", "pressure", "burnout"],
        "replies": [
            "When everything feels urgent at once, it makes complete sense to feel stretched thin. What is one tiny 10-minute step you could take, or one small break you can give yourself first?",
            "That sounds like a heavy workload. Writing swirling thoughts down in My Private Journal or picking one short break in My Daily Wellness Plan can help clear mental clutter right away.",
        ],
        "actions": [
            {"label": "My Private Journal", "route": "/journal"},
            {"label": "My Daily Wellness Plan", "route": "/plan"},
        ],
        "suggestions": ["Open Calm Space", "I need a study break idea", "Log my mood"],
    },
    {
        "keywords": ["sad", "down", "low", "lonely", "alone", "cry", "crying", "empty", "heavy", "miss", "tired of"],
        "replies": [
            "I hear how heavy things feel right now, and I'm glad you spoke up instead of holding it all silently. You don't need to force cheerfulness. Taking one gentle moment at a time is enough right now.",
            "Heavy days happen, and they do not mean you are failing. If it feels helpful, consider writing a few honest lines in My Private Journal or texting a trusted friend just to say hello.",
        ],
        "actions": [
            {"label": "My Private Journal", "route": "/journal"},
            {"label": "Crisis & Professional Help", "route": "/support"},
        ],
        "suggestions": ["Open My Daily Plan", "Helpline resources", "Log my mood"],
    },
    {
        "keywords": ["sleep", "insomnia", "awake", "tired", "exhausted", "fatigue", "night", "restless"],
        "replies": [
            "A restless mind at night is very common after busy or stressful days. Dimming screens, relaxing your shoulders, and trying 4-7-8 breathing in Calm Space can help signal to your body that it is safe to rest.",
            "When sleep feels out of reach, try not to pressure yourself into sleeping. Rest still counts. You can try the relaxation timer or 4-7-8 breathing in Calm Space.",
        ],
        "actions": [{"label": "Open Calm Space", "route": "/calm"}],
        "suggestions": ["Try Calm Space timer", "Write in Private Journal", "Log my mood"],
    },
    {
        "keywords": ["good", "better", "happy", "calm", "grateful", "proud", "peaceful", "thank", "thanks", "nice"],
        "replies": [
            "It's wonderful to notice moments of calm or gratitude! Taking 30 seconds to savor what went well helps you remember those bright spots on harder days too.",
            "Glad to hear that! Would you like to record this positive moment in your Daily Mood Tracker or save it in My Private Journal?",
        ],
        "actions": [
            {"label": "Log Mood", "route": "/mood"},
            {"label": "My Private Journal", "route": "/journal"},
        ],
        "suggestions": ["Log my mood today", "Open Daily Wellness Plan"],
    },
    {
        "keywords": ["calm down", "grounding", "reset", "relax", "breathe", "breathing"],
        "replies": [
            "Let us take a quiet pause together: drop your shoulders, inhale slowly through your nose, and let your exhale last a little longer than your inhale. You can launch our breathing circle or 5-4-3-2-1 grounding anytime in Calm Space.",
        ],
        "actions": [
            {"label": "Open Calm Space", "route": "/calm"},
            {"label": "5-4-3-2-1 Grounding", "route": "/support#grounding"},
        ],
        "suggestions": ["Open Calm Space", "Log my mood"],
    },
]


def _call_groq_chat(messages: List[Dict[str, str]], max_tokens: int = 420) -> Optional[str]:
    if not settings.groq_api_key.strip():
        return None
    try:
        with httpx.Client(timeout=18.0) as client:
            res = client.post(
                "https://api.groq.com/openai/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {settings.groq_api_key.strip()}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": settings.groq_model,
                    "messages": messages,
                    "temperature": 0.65,
                    "max_tokens": max_tokens,
                },
            )
            if res.status_code != 200:
                logger.warning("Groq API error %s: %s", res.status_code, res.text[:200])
                return None
            data = res.json()
            raw = (data["choices"][0]["message"].get("content") or "").strip()
            cleaned = re.sub(r"<think>.*?</think>", "", raw, flags=re.DOTALL).strip()
            return cleaned or None
    except Exception as exc:
        logger.warning("Groq API request failed: %s", exc)
        return None


def generate_chat_reply(user_text: str, recent_history: List[Dict[str, str]]) -> Dict:
    normalized = user_text.lower().strip()

    # Safety-first crisis check always runs locally before any AI call
    if any(kw in normalized for kw in CRISIS_KEYWORDS):
        return {
            "is_demo_label": True,
            "is_crisis_alert": True,
            "text": (
                "I'm glad you spoke up, and your safety matters deeply. Because I am an AI wellness "
                "companion and not a clinician or emergency responder, please reach out right now to "
                "someone trained to support you:\n\n"
                "• India (Tele-MANAS 24/7 Toll-Free): Call 14416 or 1-800-891-4416\n"
                "• India (Vandrevala Foundation 24/7): Call +91 9999 666 555\n"
                "• US & Canada: Call or text 988 (24/7, free & confidential)\n"
                "• Worldwide Directory: Visit findahelpline.com\n\n"
                "You do not have to carry this alone."
            ),
            "actions": [{"label": "Open Crisis & Helpline Support", "route": "/support"}],
            "suggestions": ["View all helplines", "Start 5-4-3-2-1 grounding"],
        }

    # Try Groq LLM if GROQ_API_KEY is configured
    system_prompt = (
        "You are MindCare AI, a calm, warm, supportive mental wellness companion. "
        "Keep replies concise (2-4 gentle sentences), human, and practical. "
        "NEVER diagnose mental health conditions, prescribe medication, or predict psychiatric disorders. "
        "Suggest simple non-clinical wellness habits like breathing, grounding, journaling, or reaching out to trusted people."
    )
    llm_messages = [{"role": "system", "content": system_prompt}]
    for item in recent_history[-6:]:
        role = "user" if item["sender"] == "user" else "assistant"
        llm_messages.append({"role": role, "content": item["text"]})
    llm_messages.append({"role": "user", "content": user_text})

    groq_reply = _call_groq_chat(llm_messages)
    if groq_reply:
        actions = [{"label": "Open Calm Space", "route": "/calm"}]
        if any(w in normalized for w in ["journal", "write", "stress", "exam", "work"]):
            actions.append({"label": "My Private Journal", "route": "/journal"})
        else:
            actions.append({"label": "My Daily Wellness Plan", "route": "/plan"})
        return {
            "is_demo_label": False,
            "is_crisis_alert": False,
            "text": groq_reply,
            "actions": actions,
            "suggestions": ["Log my mood", "Open Calm Space", "My Daily Wellness Plan"],
        }

    # Local rule-based fallback when GROQ_API_KEY is not configured
    for rule in THEME_RULES:
        if any(kw in normalized for kw in rule["keywords"]):
            return {
                "is_demo_label": True,
                "is_crisis_alert": False,
                "text": random.choice(rule["replies"]),
                "actions": rule["actions"],
                "suggestions": rule["suggestions"],
            }

    return {
        "is_demo_label": True,
        "is_crisis_alert": False,
        "text": (
            "Thank you for sharing that openly. Even when feelings are hard to put into neat labels, "
            "taking a moment to check in with yourself matters. This companion offers supportive "
            "reflections, not medical diagnoses. Would you like to log how you feel, visit Calm Space, "
            "or write in My Private Journal?"
        ),
        "actions": [
            {"label": "Log Daily Mood", "route": "/mood"},
            {"label": "Open Calm Space", "route": "/calm"},
        ],
        "suggestions": ["I feel stressed about exams", "Help me calm down", "Open My Daily Plan"],
    }


def generate_journal_questions(content: str, mood_id: str, tags: List[str], consent: bool) -> Dict:
    if consent and settings.groq_api_key.strip() and content.strip():
        prompt = (
            f"A user wrote a private reflection (mood: {mood_id or 'unspecified'}, "
            f"tags: {', '.join(tags) or 'none'}):\n\"{content[:800]}\"\n\n"
            "Generate exactly 3 short, gentle, non-clinical reflective questions (one per line, no numbering) "
            "to help them explore their feelings kindly. Never diagnose or give medical advice."
        )
        groq_text = _call_groq_chat(
            [
                {"role": "system", "content": "You write gentle, non-diagnostic journaling questions."},
                {"role": "user", "content": prompt},
            ],
            max_tokens=180,
        )
        if groq_text:
            lines = [ln.lstrip("-•0123456789. ").strip() for ln in groq_text.splitlines() if ln.strip()]
            if len(lines) >= 2:
                return {"questions": lines[:3], "source": "groq"}

    text = content.lower()
    questions: List[str] = []
    if "Study / Exams" in tags or any(w in text for w in ["exam", "study", "deadline"]):
        questions.append("What is one small study task you can finish in 15 minutes so today feels lighter?")
        questions.append("After studying today, what kind of short break would genuinely help your mind rest?")
    if "Work" in tags or any(w in text for w in ["work", "office", "meeting"]):
        questions.append("Which responsibility feels heaviest right now, and is any piece of it okay to pause until tomorrow?")
    if "Sleep" in tags or any(w in text for w in ["sleep", "tired", "exhausted"]):
        questions.append("What is one gentle screen-free cue that could help you wind down 20 minutes earlier tonight?")
    if "Family & Friends" in tags or any(w in text for w in ["friend", "family", "lonely"]):
        questions.append("Who is one person you trust enough to share a brief, honest hello with this week?")
    if mood_id in ("anxious", "overwhelmed") or any(w in text for w in ["worry", "anxious"]):
        questions.append("Which worries on your mind today are within your control right now, and which ones can wait?")
    if mood_id == "low" or any(w in text for w in ["sad", "heavy"]):
        questions.append("If a close friend wrote this page today, what kind sentence would you offer them?")
    if mood_id in ("radiant", "calm") or any(w in text for w in ["grateful", "happy"]):
        questions.append("What helped make space for this steadier moment, and how can you revisit it later this week?")

    fallbacks = [
        "What emotion feels loudest in this entry, and what does it seem to be asking for right now?",
        "What is one small thing you handled gently today, even if it felt minor?",
        "What is one boundary or quiet habit that would make tomorrow a little kinder?",
    ]
    for fb in fallbacks:
        if len(questions) >= 3:
            break
        if fb not in questions:
            questions.append(fb)

    return {"questions": questions[:3], "source": "local"}


def summarize_journal_entry(title: str, content: str, mood_id: str, tags: List[str], consent: bool) -> Dict:
    word_count = len(content.split()) if content.strip() else 0

    if consent and settings.groq_api_key.strip() and content.strip():
        prompt = (
            f"Summarize this private journal entry gently in 2 supportive sentences. "
            f"Never diagnose any condition.\nTitle: {title}\nMood: {mood_id or 'unspecified'}\n"
            f"Tags: {', '.join(tags) or 'none'}\nEntry: {content[:1500]}"
        )
        groq_sum = _call_groq_chat(
            [
                {"role": "system", "content": "You provide gentle, non-clinical 2-sentence journal reflections."},
                {"role": "user", "content": prompt},
            ],
            max_tokens=160,
        )
        if groq_sum:
            return {
                "summaryText": groq_sum,
                "wordCount": word_count,
                "gentleClosing": "Generated via Groq with your explicit consent. Never diagnostic.",
                "source": "groq",
            }

    mood_info = MOOD_LABELS.get(mood_id)
    if mood_info:
        label, score = mood_info
        if score <= 2:
            tone = f"This page captures a {label.lower()} moment, showing honesty about what has felt heavy."
        elif score >= 4:
            tone = f"This reflection holds a {label.lower()} tone and notes moments worth savoring."
        else:
            tone = f"This entry reflects a {label.lower()} check-in as you take the day step by step."
    else:
        tone = "You took a thoughtful pause to put your feelings into words."

    context_note = f" Key themes noted: {', '.join(tags)}." if tags else ""
    first_line = content.strip().split(".")[0].strip()
    anchor = f' Your main thought centered around: "{first_line[:120]}{"..." if len(first_line) > 120 else ""}"' if first_line else ""

    return {
        "summaryText": f"{tone}{context_note}{anchor}",
        "wordCount": word_count,
        "gentleClosing": "Private local summary only. Never diagnostic and never shared externally.",
        "source": "local",
    }
