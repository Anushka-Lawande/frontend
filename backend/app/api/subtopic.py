from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.dependencies import get_db
from app.models.subtopic import Subtopic
from app.schemas.subtopic import SubtopicCreate
from app.core.permissions import get_current_teacher

router = APIRouter(
    prefix="/subtopics",
    tags=["Subtopics"]
)


@router.post("/")
def create_subtopic(
    subtopic: SubtopicCreate,
    db: Session = Depends(get_db),
    current_teacher=Depends(get_current_teacher)
):
    new_subtopic = Subtopic(
        unit_id=subtopic.unit_id,
        name=subtopic.name
    )

    db.add(new_subtopic)
    db.commit()
    db.refresh(new_subtopic)

    return new_subtopic


@router.get("/")
def get_subtopics(
    db: Session = Depends(get_db)
):
    return db.query(Subtopic).all()