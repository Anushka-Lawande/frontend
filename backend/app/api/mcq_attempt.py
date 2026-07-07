from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.dependencies import get_db, get_current_user
from fastapi import HTTPException

from app.models.mcq import MCQ
from app.models.mcq_attempt import MCQAttempt

from app.schemas.mcq_attempt import MCQAttemptCreate


router = APIRouter(
    prefix="/mcq-attempts",
    tags=["MCQ Attempts"]
)


@router.post("/")
def attempt_mcq(
    attempt: MCQAttemptCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    mcq = db.query(MCQ).filter(
        MCQ.id == attempt.mcq_id
    ).first()

    if not mcq:
        raise HTTPException(
        status_code=404,
        detail="MCQ not found"
    )

    is_correct = (
        attempt.selected_answer ==
        mcq.correct_answer
    )

    new_attempt = MCQAttempt(
    user_id=current_user["user_id"],
    mcq_id=attempt.mcq_id,
    selected_answer=attempt.selected_answer,
    is_correct=is_correct
)

    db.add(new_attempt)
    db.commit()
    db.refresh(new_attempt)

    return {
        "correct": is_correct,
        "correct_answer": mcq.correct_answer
    }


@router.get("/")
def get_attempts(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    return db.query(MCQAttempt).filter(
        MCQAttempt.user_id == current_user["user_id"]
    ).all()