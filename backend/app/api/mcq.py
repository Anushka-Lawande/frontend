from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.dependencies import get_db

from app.models.mcq import MCQ
from app.schemas.mcq import MCQCreate
from app.core.permissions import get_current_teacher


router = APIRouter(
    prefix="/mcqs",
    tags=["MCQs"]
)


@router.post("/")
def create_mcq(
    mcq: MCQCreate,
    db: Session = Depends(get_db),
    current_teacher=Depends(get_current_teacher)
):

    new_mcq = MCQ(
        subject_id=mcq.subject_id,
        unit_id=mcq.unit_id,

        question=mcq.question,

        option_a=mcq.option_a,
        option_b=mcq.option_b,
        option_c=mcq.option_c,
        option_d=mcq.option_d,

        correct_answer=mcq.correct_answer,

        difficulty=mcq.difficulty
    )

    db.add(new_mcq)
    db.commit()
    db.refresh(new_mcq)

    return {
        "message": "MCQ created successfully"
    }


@router.get("/")
def get_mcqs(
    db: Session = Depends(get_db)
):
    return db.query(MCQ).all()