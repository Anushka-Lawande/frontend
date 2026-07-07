from pydantic import BaseModel


class UnitCreate(BaseModel):
    subject_id: int
    name: str
    description: str