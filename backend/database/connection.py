
from pathlib import Path
import os

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.engine import URL
from sqlalchemy.orm import declarative_base, sessionmaker


# 1. Locate and load the project root .env file

BASE_DIR = Path(__file__).resolve().parent.parent.parent

ENV_PATH = BASE_DIR / ".env"

load_dotenv(ENV_PATH)


# 2. Read database configuration

DB_HOST = os.getenv("DB_HOST", "localhost")
DB_PORT = int(os.getenv("DB_PORT", "3306"))
DB_USER = os.getenv("DB_USER")
DB_PASSWORD = os.getenv("DB_PASSWORD")
DB_NAME = os.getenv("DB_NAME")


# 3. Validate configuration

if not all([DB_USER, DB_PASSWORD, DB_NAME]):
    raise ValueError(
        "Database configuration is incomplete. "
        "Check your project root .env file."
    )


# 4. Construct database URL safely

DATABASE_URL = URL.create(
    drivername="mysql+pymysql",
    username=DB_USER,
    password=DB_PASSWORD,
    host=DB_HOST,
    port=DB_PORT,
    database=DB_NAME
)


# 5. Create SQLAlchemy engine

engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True
)


# 6. Create database sessions

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)


# 7. Create database model base class

Base = declarative_base()


# 8. Database session dependency

def get_db():
    db = SessionLocal()

    try:
        yield db

    finally:
        db.close()
