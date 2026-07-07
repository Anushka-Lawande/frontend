from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.dependencies import get_db

from app.models.subject import Subject
from app.models.unit import Unit
from app.models.lesson import Lesson
from app.models.lesson_progress import LessonProgress

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)


@router.get("/")
def get_dashboard(
    db: Session = Depends(get_db)
):

    total_subjects = db.query(Subject).count()

    total_topics = db.query(Unit).count()

    total_lessons = db.query(Lesson).count()

    completed_lessons = db.query(
        LessonProgress
    ).filter(
        LessonProgress.completed == True
    ).count()

    return {
        "subjects": total_subjects,
        "topics": total_topics,
        "lessons": total_lessons,
        "completed_lessons": completed_lessons
    }