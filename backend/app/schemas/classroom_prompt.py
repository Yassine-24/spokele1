# app/schemas/classroom_prompt.py
from pydantic import BaseModel
from datetime import datetime

class PromptCreate(BaseModel):
    question: str

class PromptOut(BaseModel):
    id: int
    question: str
    classroom_id: int
    created_at: datetime

    class Config:
        orm_mode = True
