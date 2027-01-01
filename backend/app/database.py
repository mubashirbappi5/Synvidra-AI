from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

from app.config import get_settings

settings = get_settings()

Base = declarative_base()

engine = None
SessionLocal = None


def init_engine():
    """Initialize SQLAlchemy engine lazily when DATABASE_URL is configured."""
    global engine, SessionLocal
    if engine is not None:
        return engine

    if not settings.DATABASE_URL:
        raise RuntimeError(
            "DATABASE_URL is not set in .env. Add your Neon PostgreSQL connection string first."
        )

    engine = create_engine(
        settings.DATABASE_URL,
        pool_pre_ping=True,   # Handles Neon serverless idle disconnects
        pool_recycle=300,
    )
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    return engine


def create_tables():
    """Create all database tables if DATABASE_URL is configured."""
    eng = init_engine()
    Base.metadata.create_all(bind=eng)


def get_db():
    """FastAPI dependency that yields a database session."""
    if SessionLocal is None:
        init_engine()
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
