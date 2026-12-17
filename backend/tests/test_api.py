import os
import sys
import tempfile

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Configure isolated test database before importing app
_tmp_db = os.path.join(tempfile.gettempdir(), "mindcare_test.db")
if os.path.exists(_tmp_db):
    os.remove(_tmp_db)

os.environ["DATABASE_URL"] = f"sqlite:///{_tmp_db}"
os.environ["GROQ_API_KEY"] = ""

from app.database import Base, get_db  # noqa: E402
from app.main import app  # noqa: E402
from app.seed import seed_database  # noqa: E402

test_engine = create_engine(
    f"sqlite:///{_tmp_db}",
    connect_args={"check_same_thread": False},
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)

Base.metadata.create_all(bind=test_engine)
with TestingSessionLocal() as db:
    seed_database(db)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)


def test_health_and_helplines():
    r = client.get("/api/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"

    hl = client.get("/api/support/helplines")
    assert hl.status_code == 200
    data = hl.json()
    assert len(data["primaryIndia"]) == 2
    assert data["primaryIndia"][0]["id"] == "in-telemanas"


def test_demo_auth_and_full_crud_flow():
    demo = client.post("/api/auth/demo")
    assert demo.status_code == 200
    token = demo.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Moods seeded (7)
    moods = client.get("/api/moods", headers=headers)
    assert moods.status_code == 200
    assert len(moods.json()) == 7

    # Create mood
    created_mood = client.post(
        "/api/moods",
        headers=headers,
        json={"moodId": "calm", "intensity": 4, "tags": ["Sleep"], "note": "Good rest"},
    )
    assert created_mood.status_code == 201
    mood_id = created_mood.json()["id"]

    # Delete mood
    assert client.delete(f"/api/moods/{mood_id}", headers=headers).status_code == 200

    # Insights (7d & 30d)
    ins7 = client.get("/api/insights?days=7", headers=headers)
    assert ins7.status_code == 200
    assert ins7.json()["totalCount"] >= 7

    # Journals + Reflective questions + Summary
    journals = client.get("/api/journals", headers=headers)
    assert journals.status_code == 200
    assert len(journals.json()) == 2

    rq = client.post(
        "/api/journals/reflective-questions",
        headers=headers,
        json={"content": "Feeling stressed about upcoming exams", "moodId": "anxious", "tags": ["Study / Exams"], "consent": True},
    )
    assert rq.status_code == 200
    assert len(rq.json()["questions"]) == 3

    j_id = journals.json()[0]["id"]
    summary = client.post(f"/api/journals/{j_id}/summarize", headers=headers, json={"consent": True})
    assert summary.status_code == 200
    assert "summaryText" in summary.json()

    # Chat + Crisis keyword check
    chat_res = client.post("/api/chat", headers=headers, json={"text": "I feel stressed about exams"})
    assert chat_res.status_code == 200
    assert len(chat_res.json()) == 2

    crisis_res = client.post("/api/chat", headers=headers, json={"text": "I feel hopeless and want to die"})
    assert crisis_res.status_code == 200
    assert crisis_res.json()[1]["isCrisisAlert"] is True
    assert "14416" in crisis_res.json()[1]["text"]

    # Wellness & Daily Plan
    w_res = client.get("/api/wellness", headers=headers)
    assert w_res.status_code == 200
    assert len(w_res.json()["activities"]) == 8

    plan_res = client.get("/api/plan", headers=headers)
    assert plan_res.status_code == 200
    assert len(plan_res.json()["items"]) == 5

    custom = client.post(
        "/api/plan/items",
        headers=headers,
        json={"title": "Tea break", "duration": "5 min", "category": "Custom"},
    )
    assert custom.status_code == 200
    assert len(custom.json()["items"]) == 6

    # Clear & Load Demo Data
    assert client.delete("/api/data/clear", headers=headers).status_code == 200
    assert len(client.get("/api/moods", headers=headers).json()) == 0

    assert client.post("/api/data/load-30day-demo", headers=headers).status_code == 200
    assert len(client.get("/api/moods", headers=headers).json()) == 12

    # Games endpoints
    diff = client.get("/api/games/find-difference/levels", headers=headers)
    assert diff.status_code == 200
    assert len(diff.json()["levels"]) == 3

    deck = client.get("/api/games/emoji-chaos/deck?level=1", headers=headers)
    assert deck.status_code == 200
    assert len(deck.json()["emojis"]) == 4

    gs = client.post(
        "/api/games/sessions",
        headers=headers,
        json={"gameId": "bubble", "level": 1, "score": 12, "moves": 12, "durationSeconds": 25, "completed": True},
    )
    assert gs.status_code == 201

    gh = client.get("/api/games/history", headers=headers)
    assert gh.status_code == 200
    assert len(gh.json()["sessions"]) >= 1
