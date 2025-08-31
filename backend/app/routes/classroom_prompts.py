from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List

from app.schemas.classroom_prompt import PromptCreate, PromptOut
from app.schemas.prompt import ResponseCreate, ResponseOut
from app.crud.classroom_prompt import get_classroom_prompts, create_classroom_prompt
from app.database import get_db
from app.auth.jwt import get_current_user
from app.models.user import User
from app.models.prompt import Prompt, Response
from app.crud.classroom import get_classroom, is_user_in_classroom

router = APIRouter(
    prefix="/classrooms/{classroom_id}/prompts",
    tags=["classroom-prompts"],
)

# GET all prompts for a classroom
@router.get("", response_model=List[PromptOut])
def list_prompts(
    classroom_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    if not is_user_in_classroom(db, user.id, classroom_id):
        raise HTTPException(403, "Not a member of this classroom")
    return get_classroom_prompts(db, classroom_id)

# POST a new prompt (only class creator)
@router.post("", response_model=PromptOut)
def create_prompt(
    classroom_id: int,
    payload: PromptCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    classroom = get_classroom(db, classroom_id)
    if not classroom or classroom.creator_id != user.id:
        raise HTTPException(403, "Not classroom owner")
    return create_classroom_prompt(db, classroom_id, payload.question)

# POST a response to a classroom prompt
@router.post(
    "/{prompt_id:int}/respond",
    response_model=ResponseOut
)
def respond_to_classroom_prompt(
    classroom_id: int,
    prompt_id: int,
    response_data: ResponseCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # membership check
    if not is_user_in_classroom(db, current_user.id, classroom_id):
        raise HTTPException(403, "Not a member of this classroom")

    # prompt exists?
    prompt = (
        db.query(Prompt)
        .filter(Prompt.id == prompt_id, Prompt.classroom_id == classroom_id)
        .first()
    )
    if not prompt:
        raise HTTPException(404, "Classroom prompt not found")

    # only one top-level vote per user
    if response_data.parent_id is None:
        existing = (
            db.query(Response)
            .filter_by(
                prompt_id=prompt_id,
                user_id=current_user.id,
                parent_id=None
            )
            .first()
        )
        if existing:
            raise HTTPException(400, "You already voted on this prompt")

    # create reply or top-level response
    resp = Response(
        prompt_id=prompt_id,
        user_id=current_user.id,
        content=response_data.content,
        vote=response_data.vote,
        parent_id=response_data.parent_id,
    )
    db.add(resp)
    db.commit()
    db.refresh(resp)

    # attach username for Pydantic
    resp.username = current_user.username

    # return only this record (no child replies yet)
    return {
        "id": resp.id,
        "content": resp.content,
        "vote": resp.vote,
        "username": resp.username,
        "created_at": resp.created_at,
        "parent_id": resp.parent_id,
        "replies": []
    }


# GET all responses for a classroom prompt
@router.get(
    "/{prompt_id:int}/responses",
    response_model=List[ResponseOut]
)
def get_classroom_prompt_responses(
    classroom_id: int,
    prompt_id: int,
    skip: int = Query(0, ge=0),
    limit: int = Query(12, ge=1),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    # membership check
    if not is_user_in_classroom(db, user.id, classroom_id):
        raise HTTPException(403, "Not a member of this classroom")

    # prompt exists?
    prompt = (
        db.query(Prompt)
        .filter(Prompt.id == prompt_id, Prompt.classroom_id == classroom_id)
        .first()
    )
    if not prompt:
        raise HTTPException(404, "Classroom prompt not found")

    # 1) load top-level responses
    top_resps = (
        db.query(Response)
        .filter(
            Response.prompt_id == prompt_id,
            Response.parent_id == None
        )
        .order_by(Response.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )

    results = []
    for r in top_resps:
        # attach username
        r.username = r.user.username if r.user else None

        # 2) fetch direct replies
        child_resps = (
            db.query(Response)
            .filter(Response.parent_id == r.id)
            .order_by(Response.created_at.asc())
            .all()
        )
        for c in child_resps:
            c.username = c.user.username if c.user else None

        # 3) serialize into the same shape your frontend expects
        results.append({
            "id": r.id,
            "content": r.content,
            "vote": r.vote,
            "username": r.username,
            "created_at": r.created_at,
            "parent_id": None,
            "replies": [
                {
                    "id": c.id,
                    "content": c.content,
                    "vote": c.vote,
                    "username": c.username,
                    "created_at": c.created_at,
                    "parent_id": c.parent_id,
                    "replies": []
                }
                for c in child_resps
            ]
        })

    return results

# GET a specific classroom prompt by ID
@router.get("/{prompt_id:int}", response_model=PromptOut)
def get_classroom_prompt_by_id(
    classroom_id: int,
    prompt_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    if not is_user_in_classroom(db, user.id, classroom_id):
        raise HTTPException(403, "Not a member of this classroom")

    prompt = db.query(Prompt).filter(
        Prompt.id == prompt_id,
        Prompt.classroom_id == classroom_id
    ).first()
    if not prompt:
        raise HTTPException(404, "Prompt not found")

    return prompt
