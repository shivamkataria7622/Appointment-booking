import os
from pathlib import Path
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from dotenv import load_dotenv

# Load environment variables from .env file in the app directory
env_path = Path(__file__).parent / '.env'
load_dotenv(dotenv_path=env_path)

# Read the DATABASE_URL from the environment
DATABASE_URL = os.getenv("DATABASE_URL")

# Create the SQLAlchemy engine
engine = create_engine(DATABASE_URL)

# Create a SessionLocal class
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Create a Base class using declarative_base()
Base = declarative_base()

# Create a get_db dependency function to yield a database session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
