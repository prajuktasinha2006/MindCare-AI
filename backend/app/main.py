from contextlib import asynccontextmanager
import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .database import Base, SessionLocal, engine, ensure_postgres_database_exists
from .routers import auth, chat, data, games, insights, journals, moods, plan, support, wellness
from .seed import seed_database

logger = logging.getLogger("mindcare")


def init_db_and_seed() -> None:
    ensure_postgres_database_exists()
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        init_db_and_seed()
        logger.info("PostgreSQL database initialized and seeded.")
    except Exception as exc:
        logger.warning(
            "Could not connect to PostgreSQL on startup (%s). "
            "Check DATABASE_URL in backend/.env and ensure PostgreSQL is running.",
            exc,
        )
    yield


app = FastAPI(
    title="MindCare AI Backend",
    version="1.0.0",
    description="FastAPI + PostgreSQL backend for MindCare AI wellness platform.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(moods.router)
app.include_router(journals.router)
app.include_router(chat.router)
app.include_router(wellness.router)
app.include_router(plan.router)
app.include_router(insights.router)
app.include_router(data.router)
app.include_router(support.router)
app.include_router(games.router)


@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "groqConfigured": bool(settings.groq_api_key.strip()),
    }
