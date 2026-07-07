from pydantic import BaseModel

class StudentProfileCreate(BaseModel):
    full_name: str
    graduation: str
    attempt: str