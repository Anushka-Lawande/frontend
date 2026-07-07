from pydantic import BaseModel


class BookmarkCreate(BaseModel):
    user_id: int
    lesson_id: int