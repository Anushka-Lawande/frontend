from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, get_current_user
from app.models.student_profile import StudentProfile
from app.schemas.student_profile import StudentProfileCreate

router = APIRouter(
    prefix="/student-profile",
    tags=["Student Profile"]
)

@router.post("/")
def create_profile(
    profile: StudentProfileCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    existing_profile = db.query(StudentProfile).filter(
        StudentProfile.user_id == current_user["user_id"]
    ).first()

    if existing_profile:
        raise HTTPException(
            status_code=400,
            detail="Profile already exists"
        )

    new_profile = StudentProfile(
        user_id=current_user["user_id"],
        full_name=profile.full_name,
        graduation=profile.graduation,
        attempt=profile.attempt
    )

    db.add(new_profile)
    db.commit()
    db.refresh(new_profile)

    return new_profile

@router.get("/me")
def get_profile(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    profile = db.query(StudentProfile).filter(
        StudentProfile.user_id == current_user["user_id"]
    ).first()

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Profile not found"
        )

    return profile