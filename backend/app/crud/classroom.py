import random, string
from sqlalchemy.orm import Session
from app.models.classroom import Classroom, ClassroomUser
from app.models.user import User
from app.schemas.classroom import ClassroomCreate

def generate_code(length=5):
    return ''.join(random.choices(string.ascii_uppercase + string.digits, k=length))

def create_classroom(db: Session, creator: User, classroom_data: ClassroomCreate):
    code = generate_code()
    classroom = Classroom(name=classroom_data.name, join_code=code, creator_id=creator.id)
    db.add(classroom)
    db.commit()
    db.refresh(classroom)

    link = ClassroomUser(user_id=creator.id, classroom_id=classroom.id)
    db.add(link)
    db.commit()

    return classroom

def join_classroom(db: Session, user: User, code: str):
    classroom = db.query(Classroom).filter(Classroom.join_code == code.upper()).first()
    if not classroom:
        return None

    existing = db.query(ClassroomUser).filter_by(user_id=user.id, classroom_id=classroom.id).first()
    if not existing:
        db.add(ClassroomUser(user_id=user.id, classroom_id=classroom.id))
        db.commit()

    return classroom

def get_user_classrooms(db: Session, user: User):
    return (
        db.query(Classroom)
        .join(ClassroomUser, Classroom.id == ClassroomUser.classroom_id)
        .filter(ClassroomUser.user_id == user.id)
        .all()
    )

def get_classroom(db: Session, classroom_id: int) -> Classroom | None:
    return db.query(Classroom).filter(Classroom.id == classroom_id).first()

def is_user_in_classroom(
    db: Session, user_id: int, classroom_id: int
) -> bool:
    return (
        db.query(ClassroomUser)
        .filter_by(user_id=user_id, classroom_id=classroom_id)
        .first()
        is not None
    )