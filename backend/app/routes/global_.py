# app/routes/global_.py

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.schemas.prompt import (
    ResponseCreate,
    ResponseOut,
    Prompt as PromptSchema
)
from app.crud import prompt as prompt_crud
from app.auth.jwt import get_current_user

router = APIRouter(
    prefix="/global-prompt",
    tags=["global-prompt"],
)


@router.get("/", response_model=PromptSchema)
def get_latest_prompt(db: Session = Depends(get_db)):
    prompt = prompt_crud.get_latest_prompt(db)
    if not prompt:
        raise HTTPException(status_code=404, detail="No prompt available")
    counts = prompt_crud.count_votes(db, prompt.id)
    return {
        "id": prompt.id,
        "question": prompt.question,
        "created_at": prompt.created_at,
        "vote_counts": counts,
        "classroom_id": None,
    }


@router.get("/responses", response_model=List[ResponseOut])
def get_prompt_responses(
    skip: int = Query(0, ge=0),
    limit: int = Query(12, ge=1),
    db: Session = Depends(get_db)
):
    prompt = prompt_crud.get_latest_prompt(db)
    if not prompt:
        raise HTTPException(status_code=404, detail="No prompt available")

    top_responses = prompt_crud.get_responses(db, prompt.id, skip, limit)

    def serialize(r):
        return {
            "id": r.id,
            "content": r.content,
            "vote": r.vote,
            "username": r.user.username if r.user else "anonymous",
            "created_at": r.created_at,
            "parent_id": r.parent_id,
            "replies": [
                {
                    "id": c.id,
                    "content": c.content,
                    "vote": c.vote,
                    "username": c.user.username if c.user else "anonymous",
                    "created_at": c.created_at,
                    "parent_id": c.parent_id,
                    "replies": []
                }
                for c in prompt_crud.get_replies(db, r.id)
            ]
        }

    return [serialize(r) for r in top_responses]


@router.get("/responses/{resp_id}/replies", response_model=List[ResponseOut])
def get_response_replies(
    resp_id: int,
    db: Session = Depends(get_db)
):
    raw = prompt_crud.get_replies(db, resp_id)
    return [
        {
            "id": r.id,
            "content": r.content,
            "vote": r.vote,
            "username": r.user.username if r.user else "anonymous",
            "created_at": r.created_at,
            "parent_id": r.parent_id,
            "replies": []
        }
        for r in raw
    ]


@router.post("/response", response_model=ResponseOut)
def submit_response(
    data: ResponseCreate,
    db: Session = Depends(get_db),
    user = Depends(get_current_user)
):
    prompt = prompt_crud.get_latest_prompt(db)
    if not prompt:
        raise HTTPException(status_code=404, detail="No prompt available")

    if data.vote not in ["yes", "no", "neutral"]:
        raise HTTPException(status_code=400, detail="Invalid vote option.")

    # create_response now handles top‐level dedupe vs. replies
    new_resp = prompt_crud.create_response(
        db,
        prompt_id=prompt.id,
        content=data.content,
        vote=data.vote,
        user=user,
        parent_id=data.parent_id,
    )

    return {
        "id": new_resp.id,
        "content": new_resp.content,
        "vote": new_resp.vote,
        "username": new_resp.user.username if new_resp.user else "anonymous",
        "created_at": new_resp.created_at,
        "parent_id": new_resp.parent_id,
        "replies": []
    }


@router.post("/create-prompt", response_model=PromptSchema)
def create_prompt(question: str, db: Session = Depends(get_db)):
    prompt = prompt_crud.create_global_prompt(db, question)
    return {
        "id": prompt.id,
        "question": prompt.question,
        "created_at": prompt.created_at,
        "vote_counts": {"yes": 0, "no": 0, "neutral": 0},
        "classroom_id": None,
    }
