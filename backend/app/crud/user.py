# app/crud/user.py

from fastapi import HTTPException
from sqlalchemy.orm import Session
from app.models.user import User
from app.schemas.user import UserCreate, UserUpdate, PasswordUpdate
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def get_user_by_email(db: Session, email: str):
    return db.query(User).filter(User.email == email).first()

def get_user_by_username(db: Session, username: str):
    return db.query(User).filter(User.username == username).first()

def create_user(db: Session, user: UserCreate):
    hashed_password = pwd_context.hash(user.password)
    db_user = User(
        email=user.email,
        username=user.username,
        hashed_password=hashed_password
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def authenticate_user(db: Session, email: str, password: str):
    user = get_user_by_email(db, email)
    if not user or not pwd_context.verify(password, user.hashed_password):
        return None
    return user

def update_user(db: Session, user_id: int, data: UserUpdate):
    """
    Update username and/or email for the given user.
    Raises HTTPException if email or username is already taken.
    """
    user = db.query(User).get(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Update email if provided
    if data.email and data.email != user.email:
        if get_user_by_email(db, data.email):
            raise HTTPException(status_code=400, detail="Email already registered")
        user.email = data.email

    # Update username if provided
    if data.username and data.username != user.username:
        if get_user_by_username(db, data.username):
            raise HTTPException(status_code=400, detail="Username already taken")
        user.username = data.username

    db.commit()
    db.refresh(user)
    return user

def change_password(db: Session, user_id: int, current_password: str, new_password: str):
    """
    Verify the current password and, if correct, set a new one.
    Returns True on success, False if current password is wrong.
    """
    user = db.query(User).get(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if not pwd_context.verify(current_password, user.hashed_password):
        return False

    user.hashed_password = pwd_context.hash(new_password)
    db.commit()
    return True
