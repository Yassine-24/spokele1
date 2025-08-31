from pydantic import BaseModel
from typing import Optional

class VoteOut(BaseModel):
    prompt_question: str
    choice: str
    classroom_name: Optional[str]
    classroom_id: Optional[int]
    response_text: Optional[str]

    class Config:
        orm_mode = True
