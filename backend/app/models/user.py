
import uuid

from sqlalchemy import Column, String, DateTime, func, Uuid

from app.database import Base


class User(Base):
    __tablename__ = "users"

    # Unique identifier for every user
    id = Column(
        Uuid(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    # User's email address
    email = Column(
        String(255),
        unique=True,
        nullable=False,
        index=True
    )

    # User's full name
    full_name = Column(
        String(100),
        nullable=True
    )

    # When the account was created
    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )
