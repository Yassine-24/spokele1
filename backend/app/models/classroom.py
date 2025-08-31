from sqlalchemy import Column, Integer, String, ForeignKey, Table
from sqlalchemy.orm import relationship
from app.database import Base

class Classroom(Base):
    __tablename__ = "classrooms"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    join_code = Column(String(5), unique=True, index=True)
    creator_id = Column(Integer, ForeignKey("users.id"))
    prompts = relationship(
        "Prompt",
        back_populates="classroom",
        cascade="all, delete-orphan",
    )
class ClassroomUser(Base):
    __tablename__ = "classroom_users"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    classroom_id = Column(Integer, ForeignKey("classrooms.id"))
