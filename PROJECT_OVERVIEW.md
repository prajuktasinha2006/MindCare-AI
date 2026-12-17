# MindCare AI — Project Overview

**MindCare AI** is a full-stack, privacy-first mental wellness platform built with **React + Vite**, **Python + FastAPI**, **PostgreSQL**, and **Groq AI**. It is designed as a calm, notebook-inspired self-reflection space for daily mood check-ins, private journaling, guided breathing and grounding, personalized daily wellness planning, and immediate crisis support routing.

> **Non-Diagnostic Principle:** MindCare AI is a supportive wellness companion. It does **not** diagnose mental health conditions, prescribe medication, or predict psychiatric disorders.

---

## 1. Architecture & Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React 19, Vite 6, React Router 7, Lucide Icons, Custom CSS | Responsive SPA with Warm Paper (light) & Night Notebook (dark) themes, collapsible sidebar, mobile bottom navigation, and route-level `PageLoader` |
| **Backend** | Python 3.13, FastAPI, Uvicorn, Pydantic v2, PyJWT, `bcrypt`, `httpx` | REST API, JWT authentication, password hashing, Groq LLM integration, local pattern analysis, and safety routing |
| **Database** | PostgreSQL 17, SQLAlchemy 2.0, `psycopg` | Persistent relational storage for users, moods, journals, chat history, wellness plans, and crisis helplines |
| **AI Layer** | Groq Chat Completions API (`qwen/qwen3.8-27b`) + Local Fallback Engine | Empathetic chat replies, optional journal reflective questions, and explicit-consent journal summaries |
| **Containerization** | Docker, Docker Compose | Containerized FastAPI backend + PostgreSQL 17 service |

---

## 2. Project Structure

```text
MindCare-AI/
├── index.html                        # App entry HTML + Newsreader & Plus Jakarta Sans fonts + early theme script
├── package.json                      # Frontend dependencies & Vite scripts
├── vite.config.js                    # Vite config with /api proxy -> http://127.0.0.1:8000
├── docker-compose.yml                # PostgreSQL 17 + FastAPI backend containers
├── start_mindcare.ps1                # Local Windows helper to start PostgreSQL, FastAPI, and Vite
├── README.md                         # Quick setup & Docker instructions
├── PROJECT_OVERVIEW.md               # Detailed project documentation
├── src/
│   ├── App.jsx                       # Lazy-loaded routes with PageLoader & Protected/Guest guards
│   ├── main.jsx                      # React root mount
│   ├── context/
│   │   └── AppContext.jsx            # Global auth, theme, Privacy Shield, and FastAPI state sync
│   ├── components/
│   │   ├── AppLayout.jsx             # Collapsible desktop sidebar, mobile header, drawer & bottom bar
│   │   ├── BrandLogo.jsx             # MindCare AI brand mark
│   │   ├── EmotionalInsightsSection.jsx # 7-day & 30-day AI Emotional Insights dashboard module
│   │   ├── Navbar.jsx                # Public top navigation bar
│   │   ├── PageLoader.jsx            # Full-screen & inline loading states
│   │   ├── ThemeToggle.jsx           # Warm Paper / Night Notebook Sun-Moon toggle
│   │   └── ToastContainer.jsx        # Non-intrusive confirmation toasts
│   ├── pages/
│   │   ├── LandingPage.jsx           # Hero + 1-tap Today's Check-In + 2x2 features + privacy & 3-step flow
│   │   ├── LoginPage.jsx             # Sign-in + 1-click Demo Notebook login
│   │   ├── RegisterPage.jsx          # New account registration
│   │   ├── DashboardPage.jsx         # Greeting, stats, 7-Day Mood Trend, AI Insights, Demo/Clear controls
│   │   ├── MoodTrackerPage.jsx       # Emoji mood selector, intensity (1-5), context tags, history & filter
│   │   ├── JournalPage.jsx           # My Private Journal with reflective questions & explicit summaries
│   │   ├── CalmSpacePage.jsx         # Breathing circle, Mindfulness Reset, 5-4-3-2-1 Grounding, Relaxation Timer
│   │   ├── WellnessPlanPage.jsx      # My Daily Wellness Plan with goals, preferences, progress & custom items
│   │   ├── WellnessPage.jsx          # Mood-matched wellness activity library & favorites
│   │   ├── ChatPage.jsx              # Supportive AI Companion (Groq + crisis keyword routing)
│   │   └── SupportPage.jsx           # India-localized & international 24/7 crisis helplines + grounding
│   ├── utils/
│   │   ├── api.js                    # Fetch wrapper with JWT Bearer token handling
│   │   ├── insightsEngine.js         # Client-side fallback for 7d/30d pattern detection
│   │   ├── journalEngine.js          # Client-side fallback for reflective questions & summaries
│   │   └── planEngine.js             # Wellness plan goals & preferences constants
│   └── styles/
│       ├── variables.css             # Warm Paper (#F6F4EF) & Night Notebook (#141715) design tokens
│       ├── global.css                # Typography, hairline cards, buttons, Privacy Shield blur, loader styles
│       ├── layout.css                # Collapsible sidebar & responsive mobile navigation styles
│       ├── landing.css               # Landing page layout & Today's Check-In card
│       ├── auth.css                  # Login & registration card styles
│       └── workspace.css             # Mood grid, charts, chat bubbles, journal sheets & breathing orb
└── backend/
    ├── Dockerfile                    # Python 3.13-slim FastAPI image
    ├── .dockerignore
    ├── .env.example                  # Template for DATABASE_URL, JWT_SECRET, GROQ_API_KEY
    ├── requirements.txt              # FastAPI, SQLAlchemy, psycopg, PyJWT, bcrypt, httpx, pytest
    ├── init_db.py                    # Standalone PostgreSQL database creator & seeder
    ├── tests/
    │   └── test_api.py               # Automated pytest suite for auth, CRUD, AI, and safety routes
    └── app/
        ├── main.py                   # FastAPI app, CORS, lifespan DB init/seed, /api/health
        ├── config.py                 # Pydantic settings loader
        ├── database.py               # SQLAlchemy engine, session, and auto-create DB helper
        ├── models.py                 # 9 PostgreSQL ORM models
        ├── schemas.py                # Pydantic request/response schemas
        ├── auth.py                   # bcrypt password hashing & JWT token verification
        ├── seed.py                   # Seeds wellness activities, helplines, and demo@mindcare.ai data
        ├── routers/                  # Modular API routers (auth, moods, journals, chat, wellness, plan, insights, data, support)
        └── services/                 # Groq AI + fallback service, insights engine, and plan generator
```

---

## 3. Core Features

1. **Landing & Authentication (`/`, `/login`, `/register`)**
   - Compact editorial hero with an interactive **Today's Check-In** card that lets visitors tap a mood emoji to enter Demo Mode directly.
   - Secure JWT + `bcrypt` registration and login, plus a 1-click **Demo Workspace** (`demo@mindcare.ai`).

2. **Dashboard & AI Emotional Insights (`/dashboard`)**
   - Displays latest mood, check-in counts, journal count, daily plan progress, **7-Day Mood Trend** chart, **Load 7-Day Demo Data**, and **Clear My Data** (with confirmation).
   - **AI Emotional Insights**: Toggleable **7 Days (Weekly)** and **30 Days (Monthly)** pattern analysis correlating moods with context tags (`Study / Exams`, `Work`, `Sleep`, `Family & Friends`, `Movement`, `Quiet Time`), complete with transparent `"How this was generated"` explanations.

3. **Daily Mood Tracker (`/mood`)**
   - 6 expressive emoji moods (`Radiant`, `Calm`, `Okay`, `Anxious`, `Low`, `Overwhelmed`), `1–5` intensity slider, context tags, optional private note, mood filter, and delete controls.

4. **My Private Journal (`/journal`)**
   - Clean writing-sheet interface with optional mood tags, context tags, search/filtering, `.txt` export, and **Privacy Shield** frosted-glass blur.
   - Optional **Reflective Questions** and explicit-consent **Gentle Summary** powered by Groq AI (or local fallback) only when the user clicks the button.

5. **Calm Space (`/calm`)**
   - **Breathing Circle**: Animated expanding/contracting orb with `Start`, `Pause`, `Resume`, and `Stop` controls, presets (`Box Breathing 4-4-4-4`, `4-7-8 Relaxing Breath`, `Gentle 5-5`), and customizable duration (`1–20` min).
   - **Mindfulness Reset**, **5-4-3-2-1 Sensory Grounding**, and a **Quiet Relaxation Timer**.

6. **My Daily Wellness Plan (`/plan`) & Wellness Ideas (`/wellness`)**
   - Generates tailored daily activities from mood, wellness goals, personal preferences, and past practiced items.
   - Supports completion checkboxes, live progress bar, **Regenerate Plan**, custom activity creation, and favorites.

7. **Supportive AI Companion (`/chat`)**
   - Powered by **Groq API** (`qwen/qwen3.8-27b`) with a non-diagnostic system prompt, automatic local fallback if no key is set, and instant local **crisis keyword detection** that surfaces emergency helplines immediately.

8. **Crisis & Help (`/support`)**
   - Always accessible (even without signing in). Highlights India's 24/7 helplines (**Tele-MANAS `14416` / `1-800-891-4416`**, **Vandrevala Foundation `+91 9999 666 555`**, **Kiran `1800-599-0019`**) and international directories (`findahelpline.com`, `988`, `116 123`) with 1-click Copy buttons and confirmation toasts.

---

## 4. PostgreSQL Database Schema

- `users`: User accounts (`id`, `name`, `email`, `password_hash`, `is_demo`, `created_at`)
- `mood_entries`: Saved mood check-ins (`mood_id`, `intensity`, `tags`, `note`, `created_at`)
- `journal_entries`: Private journal pages (`title`, `mood_id`, `tags`, `content`, `created_at`, `updated_at`)
- `chat_messages`: Persisted conversation history (`sender`, `text`, `is_demo_label`, `is_crisis_alert`, `actions`, `suggestions`)
- `wellness_activities` & `user_wellness_states`: Catalog of wellness activities and per-user practiced/saved flags
- `daily_plans` & `daily_plan_items`: Personalized daily wellness plan settings and checklist items
- `crisis_helplines`: Primary India and international helpline directory

---

## 5. API Endpoints

- `GET /api/health` — Backend health & Groq configuration status
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/demo`, `GET /api/auth/me`
- `GET /api/moods`, `POST /api/moods`, `DELETE /api/moods/{id}`
- `GET /api/journals`, `POST /api/journals`, `PUT /api/journals/{id}`, `DELETE /api/journals/{id}`
- `POST /api/journals/reflective-questions`, `POST /api/journals/{id}/summarize`
- `GET /api/chat`, `POST /api/chat`, `DELETE /api/chat`
- `GET /api/wellness`, `POST /api/wellness/{id}/toggle-complete`, `POST /api/wellness/{id}/toggle-save`
- `GET /api/plan`, `PUT /api/plan`, `POST /api/plan/items`, `POST /api/plan/items/{id}/toggle`, `DELETE /api/plan/items/{id}`
- `GET /api/insights?days=7|30`
- `POST /api/data/load-demo`, `POST /api/data/load-30day-demo`, `DELETE /api/data/clear`
- `GET /api/support/helplines`
