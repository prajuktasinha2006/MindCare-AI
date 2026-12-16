"""Initialize local PostgreSQL database, create tables, and seed initial data."""

from app.main import init_db_and_seed


if __name__ == "__main__":
    init_db_and_seed()
    print("MindCare AI PostgreSQL database initialized and seeded successfully.")
