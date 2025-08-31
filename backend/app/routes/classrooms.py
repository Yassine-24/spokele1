from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.schemas.classroom import ClassroomCreate, ClassroomOut
from app.crud import classroom as crud
from app.auth.jwt import get_current_user
from app.database import get_db
from app.models.classroom import Classroom, ClassroomUser
from app.models.prompt import Prompt, Response
from app.models.user import User

router = APIRouter()

@router.post("/classrooms/create", response_model=ClassroomOut)
def create_classroom(
    classroom: ClassroomCreate,
    db: Session = Depends(get_db),
    user = Depends(get_current_user)
):
    return crud.create_classroom(db, user, classroom)

@router.post("/classrooms/join", response_model=ClassroomOut)
def join_classroom(
    code: str,
    db: Session = Depends(get_db),
    user = Depends(get_current_user)
):
    result = crud.join_classroom(db, user, code)
    if not result:
        raise HTTPException(status_code=404, detail="Invalid code")
    return result

@router.get("/classrooms/me", response_model=list[ClassroomOut])
def get_my_classrooms(
    db: Session = Depends(get_db),
    user = Depends(get_current_user)
):
    return crud.get_user_classrooms(db, user)

@router.get("/classrooms/{classroom_id}/dashboard")
def classroom_dashboard(
    classroom_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Step 1: Get classroom
    classroom = db.query(Classroom).filter(Classroom.id == classroom_id).first()
    if not classroom:
        raise HTTPException(status_code=404, detail="Classroom not found")

    if classroom.creator_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to view this dashboard")

    # Step 2: Get all students in the class
    student_links = db.query(ClassroomUser).filter(ClassroomUser.classroom_id == classroom_id).all()
    student_ids = [link.user_id for link in student_links]
    students = db.query(User).filter(User.id.in_(student_ids)).all()

    # Step 3: Get all prompts and responses in this classroom
    prompts = db.query(Prompt).filter(Prompt.classroom_id == classroom_id).all()

    result = []
    for prompt in prompts:
        # Find user IDs who responded to this prompt
        responder_ids = {r.user_id for r in prompt.responses}

        participation = []
        for student in students:
            participation.append({
                "username": student.username,
                "has_responded": student.id in responder_ids
            })

        result.append({
            "id": prompt.id,
            "question": prompt.question,
            "created_at": prompt.created_at,
            "responses": participation
        })

    return {
        "classroom_id": classroom.id,
        "classroom_name": classroom.name,
        "prompts": result
    }