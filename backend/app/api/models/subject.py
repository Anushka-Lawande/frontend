from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from app.core.database import Base


class Subject(Base):
    __tablename__ = "subjects"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String, nullable=False)

    description = Column(String)

    icon = Column(String)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    units = relationship(
        "Unit",
        back_populates="subject"
    )