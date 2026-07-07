from pydantic import BaseModel


class MCQCreate(BaseModel):
    subject_id: int
    unit_id: int

    question: str

    option_a: str
    option_b: str
    option_c: str
    option_d: str

    correct_answer: str

    difficulty: str