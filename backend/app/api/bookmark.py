from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, get_current_user

from app.models.bookmark import Bookmark
from app.schemas.bookmark import BookmarkCreate

router = APIRouter(
    prefix="/bookmarks",
    tags=["Bookmarks"]
)

@router.post("/")
def create_bookmark(
    bookmark: BookmarkCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    new_bookmark = Bookmark(
        user_id=current_user["user_id"],
        lesson_id=bookmark.lesson_id
    )

    db.add(new_bookmark)
    db.commit()
    db.refresh(new_bookmark)

    return {
        "message": "Bookmark added"
    }


@router.get("/")
def get_bookmarks(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    return db.query(Bookmark).filter(
        Bookmark.user_id == current_user["user_id"]
    ).all()