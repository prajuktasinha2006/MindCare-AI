# MindCare AI

A calm, privacy-first full-stack mental wellness platform built with **Vite + React**, **Python + FastAPI**, **PostgreSQL**, and **Groq AI**.

> **Important Note:** MindCare AI is a supportive self-care and reflection tool. It **does not** diagnose mental health conditions, prescribe medication, or replace licensed professional or emergency care.

---

## Key Features

- **Daily Emoji Mood Tracker (`/mood`)**: Log moods with intensity (`1–5`), life-context tags (`Sleep`, `Study / Exams`, `Work`, `Family & Friends`, `Movement`, `Quiet Time`), and private notes.
- **AI Emotional Insights (Dashboard)**: Analyzes saved mood history over **7-day (weekly)** and **30-day (monthly)** windows, correlates context tags, and explains how each observation was generated.
- **My Private Journal (`/journal`)**: Write, edit, search, and filter entries by mood or context tags, export to `.txt`, request optional reflective questions, and generate gentle summaries only with explicit user click/consent.
- **Calm Space (`/calm`)**: Interactive animated breathing circle (`Start`, `Pause`, `Resume`, `Stop`, customizable duration), 4-step mindfulness reset, `5-4-3-2-1` sensory grounding, and an unplugged relaxation timer.
- **My Daily Wellness Plan (`/plan`)**: Personalized daily checklist based on mood, goals, and preferences, with progress tracking, **Regenerate Plan**, and custom activity creation.
- **Supportive AI Companion (`/chat`)**: Powered by **Groq API** (with automatic local fallback when `GROQ_API_KEY` is not set) and built-in crisis keyword detection.
- **Crisis & Help (`/support`)**: Always-accessible 24/7 helplines including India's **Tele-MANAS (`14416`, `1-800-891-4416`)**, **Vandrevala Foundation (`+91 9999 666 555`)**, and the international **Find A Helpline** directory, with one-click Copy buttons.
- **Privacy & Theme Controls**: One-click **Privacy Shield** blur for sensitive notes, **Clear My Data** reset, **Load 7-Day Demo Data**, collapsible desktop sidebar, mobile bottom navigation, and **Warm Paper (Light)** / **Night Notebook (Dark)** modes.

---

## Tech Stack

- **Frontend**: React 19, Vite, React Router, Lucide Icons, Custom CSS
- **Backend**: Python 3.13, FastAPI, SQLAlchemy 2.0, `psycopg`, PyJWT, `bcrypt`, `httpx`
- **Database**: PostgreSQL
- **AI**: Groq Chat Completions API (with local fallback engine)

---

## Local Setup

### 1. Backend (FastAPI + PostgreSQL)

```powershell
cd backend
python -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
```

Copy `backend/.env.example` to `backend/.env` and set your PostgreSQL URL and optional Groq API key:

```env
DATABASE_URL=postgresql+psycopg://postgres:YOUR_PASSWORD@localhost:5432/mindcare_ai
JWT_SECRET=replace-with-a-random-secret
GROQ_API_KEY=gsk_your_groq_key_here
GROQ_MODEL=qwen/qwen3.8-27b
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

Initialize the PostgreSQL database and seed demo data:

```powershell
backend\.venv\Scripts\python.exe backend\init_db.py
backend\.venv\Scripts\uvicorn.exe app.main:app --app-dir backend --host 127.0.0.1 --port 8000
```

### 2. Frontend (Vite + React)

```powershell
npm install
npm run dev
```

### 3. Docker Setup (Backend + PostgreSQL)

If you have Docker Desktop installed, you can run PostgreSQL and the FastAPI backend together:

1. Copy `backend/.env.example` to `backend/.env` and optionally add your `GROQ_API_KEY`.
2. Start the containers:

```powershell
docker compose up --build
```

The FastAPI backend will be available at `http://127.0.0.1:8000` (and PostgreSQL at `127.0.0.1:5432`), with tables and demo data seeded automatically on startup.
