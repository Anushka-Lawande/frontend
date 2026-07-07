from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.dependencies import get_db
from app.models.subject import Subject
from app.schemas.subject import SubjectCreate
from app.core.permissions import get_current_teacher

router = APIRouter(
    prefix="/subjects",
    tags=["Subjects"]
)


@router.post("/")
def create_subject(
    subject: SubjectCreate,
    db: Session = Depends(get_db),
    current_teacher=Depends(get_current_teacher)
):

    new_subject = Subject(
        name=subject.name,
        description=subject.description,
        icon=subject.icon
    )

    db.add(new_subject)

    db.commit()

    db.refresh(new_subject)

    return new_subject


@router.get("/")
def get_subjects(
    db: Session = Depends(get_db)
):
    return db.query(Subject).all()