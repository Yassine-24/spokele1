# app/crud/prompt.py

from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models.prompt import Prompt as PromptModel, Response as ResponseModel
from app.schemas.prompt import ResponseCreate
from app.models.user import User


def get_latest_prompt(db: Session):
    """Return the most recent global prompt (classroom_id IS NULL)."""
    return (
        db.query(PromptModel)
          .filter(PromptModel.classroom_id == None)
          .order_by(PromptModel.created_at.desc())
          .first()
    )


def count_votes(db: Session, prompt_id: int) -> dict[str, int]:
    """
    Return a dict with keys "yes", "no", "neutral" and their respective counts.
    """
    results = (
        db.query(ResponseModel.vote, func.count(ResponseModel.id))
        .filter(
            ResponseModel.prompt_id == prompt_id,
            ResponseModel.parent_id == None   # only top-level responses
        )
        .group_by(ResponseModel.vote)
        .all()
    )
    counts = {"yes": 0, "no": 0, "neutral": 0}
    for vote_value, cnt in results:
        counts[vote_value] = cnt
    return counts


def get_responses(
    db: Session,
    prompt_id: int,
    skip: int = 0,
    limit: int = 12
) -> list[ResponseModel]:
    """
    Return only top-level responses (parent_id IS NULL) for a given prompt,
    most recent first.
    """
    return (
        db.query(ResponseModel)
        .filter(
            ResponseModel.prompt_id == prompt_id,
            ResponseModel.parent_id == None
        )
        .order_by(ResponseModel.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


def get_replies(db: Session, response_id: int) -> list[ResponseModel]:
    """
    Return all direct child replies for a given response, oldest first.
    """
    return (
        db.query(ResponseModel)
        .filter(ResponseModel.parent_id == response_id)
        .order_by(ResponseModel.created_at.asc())
        .all()
    )


def get_user_response(db: Session, prompt_id: int, user_id: int):
    """
    Check if this user already submitted a top-level response for the given prompt.
    """
    return (
        db.query(ResponseModel)
        .filter_by(prompt_id=prompt_id, user_id=user_id, parent_id=None)
        .first()
    )


def create_response(
    db: Session,
    prompt_id: int,
    content: str | None,
    vote: str,
    user: User,
    parent_id: int | None = None
) -> ResponseModel:
    """
    Insert a new Response.
    - If parent_id is None (top-level), and the user already has one, returns existing.
    - If parent_id is set (a reply), always creates a new record.
    """
    if parent_id is None:
        existing = get_user_response(db, prompt_id, user.id)
        if existing:
            return existing

    response = ResponseModel(
        content=content,
        vote=vote,
        prompt_id=prompt_id,
        user_id=user.id,
        parent_id=parent_id,
    )
    db.add(response)
    db.commit()
    db.refresh(response)
    return response


def create_global_prompt(db: Session, question: str) -> PromptModel:
    """
    Create a new global prompt with classroom_id = NULL.
    """
    prompt = PromptModel(question=question, classroom_id=None)
    db.add(prompt)
    db.commit()
    db.refresh(prompt)
    return prompt
