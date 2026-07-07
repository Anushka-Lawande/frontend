from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    ForeignKey,
    DateTime
)

from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.core.database import Base


class Lesson(Base):
    __tablename__ = "lessons"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    subtopic_id = Column(
        Integer,
        ForeignKey("subtopics.id"),
        nullable=False
    )

    title = Column(
        String,
        nullable=False
    )

    content = Column(Text)

    video_url = Column(String)

    pdf_url = Column(String)

    order_no = Column(Integer)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    subtopic = relationship(
        "Subtopic",
        back_populates="lessons"
    )