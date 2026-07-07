from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship

from app.core.database import Base


class Unit(Base):
    __tablename__ = "units"

    id = Column(Integer, primary_key=True, index=True)

    subject_id = Column(
        Integer,
        ForeignKey("subjects.id"),
        nullable=False
    )

    name = Column(String, nullable=False)

    description = Column(String)

    subject = relationship(
        "Subject",
        back_populates="units"
    )

    subtopics = relationship(
    "Subtopic",
    back_populates="unit"
)