from pydantic import BaseModel

class LessonProgressCreate(BaseModel):
    lesson_id: int
    completed: bool = True