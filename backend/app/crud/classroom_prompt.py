# app/crud/classroom_prompt.py
from sqlalchemy.orm import Session
from app.models.prompt import Prompt as PromptModel
from app.schemas.classroom_prompt import PromptCreate
from typing import List

def get_classroom_prompts(db: Session, classroom_id: int) -> List[PromptModel]:
    return (
        db.query(PromptModel)
        .filter(PromptModel.classroom_id == classroom_id)
        .order_by(PromptModel.created_at.desc())
        .all()
    )

def create_classroom_prompt(
    db: Session, classroom_id: int, question: str
) -> PromptModel:
    prompt = PromptModel(question=question, classroom_id=classroom_id)
    db.add(prompt)
    db.commit()
    db.refresh(prompt)
    return prompt
