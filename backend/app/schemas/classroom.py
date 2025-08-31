from pydantic import BaseModel

class ClassroomCreate(BaseModel):
    name: str

class ClassroomOut(BaseModel):
    id: int
    name: str
    join_code: str
    creator_id: int

    class Config:
        orm_mode = True
