from pydantic import BaseModel


class LessonCreate(BaseModel):
    subtopic_id: int
    title: str
    content: str | None = None
    video_url: str | None = None
    pdf_url: str | None = None
    order_no: int | None = None