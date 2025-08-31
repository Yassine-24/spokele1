from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import users, classrooms, global_ as global_routes
from app.database import engine
from app.models.user import Base
from app.routes.classroom_prompts import router as classroom_prompts_router
from fastapi.responses import FileResponse
from pathlib import Path

Base.metadata.create_all(bind=engine)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(users.router)
app.include_router(classrooms.router)
app.include_router(global_routes.router)  # ✅ PREFIX HERE
app.include_router(classroom_prompts_router)

@app.get("/favicon.ico", include_in_schema=False)
async def favicon():
    # adjust this path if your folder layout differs
    ico_path = Path(__file__).resolve().parent.parent / "frontend" / "public" / "favicon.ico"
    return FileResponse(ico_path)