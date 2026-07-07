from pydantic import BaseModel

class MCQAttemptCreate(BaseModel):
    mcq_id: int
    selected_answer: str