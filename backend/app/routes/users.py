# app/routes/users.py
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import timedelta
from app.models.prompt import Response, Prompt
from app.models.classroom import Classroom
from app.schemas.vote import VoteOut
from typing import List
from app.schemas.user import UserCreate, User, UserUpdate, PasswordUpdate
from app.crud import user as user_crud
from app.auth.jwt import create_access_token, get_current_user
from app.database import get_db

ACCESS_TOKEN_EXPIRE_MINUTES = 30

router = APIRouter()

@router.post("/signup", response_model=User)
def signup(user: UserCreate, db: Session = Depends(get_db)):
    if user_crud.get_user_by_email(db, email=user.email):
        raise HTTPException(status_code=400, detail="Email already registered")
    if user_crud.get_user_by_username(db, username=user.username):
        raise HTTPException(status_code=400, detail="Username already taken")
    return user_crud.create_user(db, user)

@router.post("/token")
def login_for_access_token(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    user = user_crud.authenticate_user(db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(status_code=401, detail="Incorrect username or password")
    token = create_access_token(
        data={"sub": user.email},
        expires_delta=timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    return {"access_token": token, "token_type": "bearer"}

@router.get("/users/me", response_model=User)
def read_users_me(current_user: User = Depends(get_current_user)):
    return current_user

@router.put("/users/me", response_model=User)
def update_users_me(
    payload: UserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # update username/email
    updated = user_crud.update_user(db, user_id=current_user.id, data=payload)
    return updated

@router.put("/users/me/password")
def change_password(
    payload: PasswordUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # verify current and set new password
    success = user_crud.change_password(
        db,
        user_id=current_user.id,
        current_password=payload.current_password,
        new_password=payload.new_password
    )
    if not success:
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    return {"detail": "Password updated successfully"}

@router.get("/users/my-votes", response_model=List[VoteOut])
def get_my_votes(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Only fetch top-level responses (parent_id IS NULL)
    responses = (
        db.query(Response)
        .join(Prompt, Prompt.id == Response.prompt_id)
        .outerjoin(Classroom, Classroom.id == Prompt.classroom_id)
        .filter(
            Response.user_id == current_user.id,
            Response.parent_id == None    # <-- exclude replies
        )
        .order_by(Response.created_at.desc())
        .all()
    )

    result = []
    for r in responses:
        result.append({
            "prompt_question": r.prompt.question,
            "choice": r.vote,
            "classroom_name": r.prompt.classroom.name if r.prompt.classroom else None,
            "classroom_id": r.prompt.classroom.id if r.prompt.classroom else None,
            "response_text": r.content
        })
    return result