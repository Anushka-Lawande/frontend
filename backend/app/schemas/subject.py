from pydantic import BaseModel


class SubjectCreate(BaseModel):
    name: str
    description: str
    icon: str


class SubjectResponse(BaseModel):
    id: int
    name: str
    description: str
    icon: str

    class Config:
        from_attributes = True