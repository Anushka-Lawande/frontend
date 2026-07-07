from sqlalchemy import Column, Integer, String, ForeignKey
from app.core.database import Base

class StudentProfile(Base):
    __tablename__ = "student_profiles"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        unique=True
    )

    full_name = Column(String, nullable=False)

    graduation = Column(String)

    attempt = Column(String)