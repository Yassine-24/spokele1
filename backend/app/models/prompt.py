from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, func
from sqlalchemy.orm import relationship
from app.database import Base
from datetime import datetime

class Prompt(Base):
    __tablename__ = "prompts"

    id           = Column(Integer, primary_key=True, index=True)
    question     = Column(String, nullable=False)
    classroom_id = Column(Integer, ForeignKey("classrooms.id"), nullable=True)
    created_at   = Column(DateTime(timezone=True), server_default=func.now())

    # Tie Prompt.responses → Response.prompt_id explicitly
    responses = relationship(
        "Response",
        back_populates="prompt",
        foreign_keys="[Response.prompt_id]"
    )
    classroom = relationship("Classroom", back_populates="prompts")


class Response(Base):
    __tablename__ = "responses"

    id         = Column(Integer, primary_key=True, index=True)
    content    = Column(String(300), nullable=True)
    vote       = Column(String, nullable=False)
    prompt_id  = Column(Integer, ForeignKey("prompts.id"), nullable=False)
    user_id    = Column(Integer, ForeignKey("users.id"),   nullable=False)
    parent_id  = Column(Integer, ForeignKey("responses.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Unambiguous link back to Prompt
    prompt = relationship(
        "Prompt",
        back_populates="responses",
        foreign_keys=[prompt_id]
    )

    # Standard user relationship
    user = relationship("User", back_populates="responses")

    # Self-referential parent/replies
    parent = relationship(
        "Response",
        remote_side=[id],
        back_populates="replies",
        foreign_keys=[parent_id]
    )
    replies = relationship(
        "Response",
        back_populates="parent",
        cascade="all, delete-orphan",
        foreign_keys=[parent_id]
    )
