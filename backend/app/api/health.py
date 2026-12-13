
from fastapi import APIRouter
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from app.database import engine

router = APIRouter()


@router.get("/health")
def health_check():
    return {"status": "ok"}



@router.get("/db-health")
def database_health_check():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "database": "connected",
            "status": "ok"
        }

    except Exception as e:
        print("DATABASE CONNECTION ERROR:", repr(e))

        return {
            "database": "disconnected",
            "status": "error"
        }

