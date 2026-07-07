from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship

from app.core.database import Base


class Subtopic(Base):
    __tablename__ = "subtopics"

    id = Column(Integer, primary_key=True, index=True)

    unit_id = Column(
        Integer,
        ForeignKey("units.id"),
        nullable=False
    )

    name = Column(String, nullable=False)

    unit = relationship(
        "Unit",
        back_populates="subtopics"
    )

    lessons = relationship(
    "Lesson",
    back_populates="subtopic"
)