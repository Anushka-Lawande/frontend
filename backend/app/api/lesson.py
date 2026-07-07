from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.dependencies import get_db
from app.models.lesson import Lesson
from app.schemas.lesson import LessonCreate
from app.core.permissions import get_current_teacher

router = APIRouter(
    prefix="/lessons",
    tags=["Lessons"]
)


@router.post("/")
def create_lesson(
    lesson: LessonCreate,
    db: Session = Depends(get_db),
    current_teacher=Depends(get_current_teacher)
):
    new_lesson = Lesson(
        subtopic_id=lesson.subtopic_id,
        title=lesson.title,
        content=lesson.content,
        video_url=lesson.video_url,
        pdf_url=lesson.pdf_url,
        order_no=lesson.order_no
    )

    db.add(new_lesson)
    db.commit()
    db.refresh(new_lesson)

    return new_lesson


@router.get("/")
def get_lessons(
    db: Session = Depends(get_db)
):
    return db.query(Lesson).all()