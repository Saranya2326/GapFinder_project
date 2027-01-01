from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from .auth import get_current_user
from .database import get_connection
from .courses import all_courses, ROLE_COURSES

router = APIRouter(prefix="/api/learning", tags=["Learning Hub"])
COURSES = all_courses()

class ProgressBody(BaseModel):
    course_id: str
    completed: bool

@router.get("/roles")
def roles(user=Depends(get_current_user)):
    return {"roles": list(ROLE_COURSES.keys())}

@router.get("/courses")
def courses(role: str | None = None, user=Depends(get_current_user)):
    if role and role not in ROLE_COURSES:
        raise HTTPException(status_code=404, detail="Role not found")
    items = [c.copy() for c in COURSES if not role or c["role"] == role]
    with get_connection() as conn:
        rows = conn.execute("SELECT course_id,completed FROM learning_progress WHERE user_id=?",
                            (user["id"],)).fetchall()
    saved = {r["course_id"]: bool(r["completed"]) for r in rows}
    for c in items:
        c["completed"] = saved.get(c["id"], False)
    return {"courses": items}

@router.post("/progress")
def save_progress(body: ProgressBody, user=Depends(get_current_user)):
    if body.course_id not in {c["id"] for c in COURSES}:
        raise HTTPException(status_code=404, detail="Course not found")
    with get_connection() as conn:
        conn.execute("""
          INSERT INTO learning_progress(user_id,course_id,completed)
          VALUES(?,?,?)
          ON CONFLICT(user_id,course_id)
          DO UPDATE SET completed=excluded.completed, updated_at=CURRENT_TIMESTAMP
        """, (user["id"], body.course_id, int(body.completed)))
    return {"message":"Progress saved","course_id":body.course_id,"completed":body.completed}
