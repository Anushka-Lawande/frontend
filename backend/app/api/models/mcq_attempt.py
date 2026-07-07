from sqlalchemy import (
    Column,
    Integer,
    String,
    Boolean,
    ForeignKey,
    DateTime
)

from sqlalchemy.sql import func

from app.core.database import Base


class MCQAttempt(Base):
    __tablename__ = "mcq_attempts"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    mcq_id = Column(
        Integer,
        ForeignKey("mcqs.id"),
        nullable=False
    )

    selected_answer = Column(
        String,
        nullable=False
    )

    is_correct = Column(
        Boolean,
        default=False
    )

    attempted_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )