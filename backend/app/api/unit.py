from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.dependencies import get_db
from app.models.unit import Unit
from app.schemas.unit import UnitCreate
from app.core.permissions import get_current_teacher

router = APIRouter(
    prefix="/units",
    tags=["Units"]
)


@router.post("/")
def create_unit(
    unit: UnitCreate,
    db: Session = Depends(get_db),
    current_teacher=Depends(get_current_teacher)
):
    new_unit = Unit(
        subject_id=unit.subject_id,
        name=unit.name,
        description=unit.description
    )

    db.add(new_unit)
    db.commit()
    db.refresh(new_unit)

    return new_unit


@router.get("/")
def get_units(
    db: Session = Depends(get_db)
):
    return db.query(Unit).all()

#eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX2lkIjoyLCJlbWFpbCI6InRlYWNoZXJAZ21haWwuY29tIiwicm9sZSI6InRlYWNoZXIiLCJleHAiOjE3ODI5NzE1Mjl9.pfhSUpgCTGbIeOKkCt-9TocFuqAR_uAULoUzAenBLUc

#eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX2lkIjoxLCJlbWFpbCI6ImRpa3NoYUBnbWFpbC5jb20iLCJyb2xlIjoic3R1ZGVudCIsImV4cCI6MTc4Mjk3MTYwNX0.KYmFLlhlJLzjJhEyhxS01r9TtZK5G0OWNu_DPfdMK5o