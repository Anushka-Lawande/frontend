from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, get_current_user
from app.models.lesson_progress import LessonProgress
from app.schemas.lesson_progress import LessonProgressCreate

router = APIRouter(
    prefix="/lesson-progress",
    tags=["Lesson Progress"]
)


@router.post("/")
def mark_lesson_completed(
    progress: LessonProgressCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    new_progress = LessonProgress(
    user_id=current_user["user_id"],
    lesson_id=progress.lesson_id,
    completed=progress.completed
)

    db.add(new_progress)
    db.commit()
    db.refresh(new_progress)

    return {
        "message": "Lesson marked completed"
    }


@router.get("/")
def get_progress(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    return db.query(LessonProgress).filter(
        LessonProgress.user_id == current_user["user_id"]
    ).all()