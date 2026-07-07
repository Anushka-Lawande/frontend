from pydantic import BaseModel


class SubtopicCreate(BaseModel):
    unit_id: int
    name: str