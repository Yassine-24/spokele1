# app/schemas/prompt.py
from pydantic import BaseModel
from typing import List, Dict, Optional
from datetime import datetime

class Prompt(BaseModel):
    id: int
    question: str
    created_at: datetime
    vote_counts: Dict[str, int]   # {"yes": x, "no": y, "neutral": z}
    classroom_id: Optional[int] = None
    
    class Config:
        from_attributes = True

class ResponseCreate(BaseModel):
    content: Optional[str]       # allow null (no explanation)
    vote: str                    # "yes" | "no" | "neutral"
    parent_id: Optional[int] = None    # new

class ResponseOut(BaseModel):
    id: int
    content: Optional[str]
    vote: str
    username: Optional[str]
    created_at: datetime
    parent_id: Optional[int] = None      # new
    replies: List["ResponseOut"] = []   # new

    class Config:
        from_attributes = True
