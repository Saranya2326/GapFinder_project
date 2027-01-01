import json
import uuid
from pathlib import Path

import fitz
from fastapi import FastAPI, Depends, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from .config import FRONTEND_ORIGIN, UPLOAD_DIR
from .database import init_db, get_connection
from .auth import router as auth_router, get_current_user
from .learning import router as learning_router
from .chatbot import router as chatbot_router
from .knowledge_base import ROLE_SKILLS
from .services import analyze_syllabus

app = FastAPI(title="GapFinder AI", description="GapFinder + Learning Platform + AI Career Assistant", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_ORIGIN, "http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(learning_router)
app.include_router(chatbot_router)

@app.on_event("startup")
def startup():
    init_db()

@app.get("/")
def home():
    return {"app":"GapFinder AI","status":"running","modules":["GapFinder","Learning Hub","AI Career Assistant"]}

@app.get("/api/health")
def health():
    return {"status":"ok","app":"GapFinder AI"}

@app.get("/api/roles")
def get_roles(user=Depends(get_current_user)):
    return {"roles":list(ROLE_SKILLS.keys())}

@app.post("/api/upload/syllabus")
async def upload_syllabus(file: UploadFile = File(...), user=Depends(get_current_user)):
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Upload a PDF syllabus file")
    content = await file.read()
    if len(content) > 12 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="PDF must be 12 MB or smaller")
    if not content.startswith(b"%PDF"):
        raise HTTPException(status_code=400, detail="The uploaded file is not a valid PDF")
    upload_id = str(uuid.uuid4())
    path = UPLOAD_DIR / f"{upload_id}.pdf"
    path.write_bytes(content)
    try:
        doc = fitz.open(path)
        text = "\n".join(page.get_text() for page in doc)
        doc.close()
    except Exception:
        path.unlink(missing_ok=True)
        raise HTTPException(status_code=400, detail="Could not read this PDF")
    if len(text.strip()) < 40:
        path.unlink(missing_ok=True)
        raise HTTPException(status_code=400, detail="No selectable text found. Scanned PDFs need OCR.")
    return {"upload_id":upload_id,"filename":Path(file.filename).name,"characters":len(text)}

@app.post("/api/analyze")
def analyze(upload_id: str = Form(...), role: str = Form(...), user=Depends(get_current_user)):
    if role not in ROLE_SKILLS:
        raise HTTPException(status_code=400, detail="Select a supported career role")
    path = UPLOAD_DIR / f"{upload_id}.pdf"
    if not path.exists():
        raise HTTPException(status_code=404, detail="Uploaded syllabus not found. Please upload again.")
    try:
        doc = fitz.open(path)
        syllabus_text = "\n".join(page.get_text() for page in doc)
        doc.close()
    except Exception:
        raise HTTPException(status_code=400, detail="Could not read uploaded PDF")
    result = analyze_syllabus(syllabus_text, role)
    analysis_id = str(uuid.uuid4())
    with get_connection() as conn:
        conn.execute("""INSERT INTO analyses(id,user_id,role,filename,syllabus_text,result_json)
                        VALUES(?,?,?,?,?,?)""",
                     (analysis_id,user["id"],role,path.name,syllabus_text,json.dumps(result)))
    return {"analysis_id":analysis_id,"result":result}

@app.get("/api/analysis/{analysis_id}")
def get_analysis(analysis_id: str, user=Depends(get_current_user)):
    with get_connection() as conn:
        row = conn.execute("SELECT result_json FROM analyses WHERE id=? AND user_id=?",
                           (analysis_id,user["id"])).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Analysis not found")
    return {"analysis_id":analysis_id,"result":json.loads(row["result_json"])}

@app.get("/api/analyses")
def list_analyses(user=Depends(get_current_user)):
    with get_connection() as conn:
        rows = conn.execute("""SELECT id,role,filename,created_at,result_json FROM analyses
                               WHERE user_id=? ORDER BY created_at DESC LIMIT 20""",
                            (user["id"],)).fetchall()
    items=[]
    for row in rows:
        result=json.loads(row["result_json"])
        items.append({"analysis_id":row["id"],"role":row["role"],"filename":row["filename"],
                      "created_at":row["created_at"],"coverage":result.get("coverage",0)})
    return {"analyses":items}

@app.post("/api/roadmap/generate")
def generate_roadmap(role: str = Form(...), duration_weeks: int = Form(8),
                     weekly_hours: int = Form(6), user=Depends(get_current_user)):
    if role not in ROLE_SKILLS:
        raise HTTPException(status_code=400, detail="Unsupported role")
    duration_weeks=max(4,min(duration_weeks,16))
    weekly_hours=max(2,min(weekly_hours,30))
    skills=ROLE_SKILLS[role]
    tasks=[]
    for week in range(1,duration_weeks+1):
        start=(week-1)*len(skills)//duration_weeks
        end=max(start+1,week*len(skills)//duration_weeks)
        topics=skills[start:end] or [skills[(week-1)%len(skills)]]
        tasks.append({"week":week,"title":f"Week {week}: {', '.join(topics)}",
                      "topics":topics,"hours":weekly_hours,
                      "task":f"Study {', '.join(topics)} and complete a small practical exercise."})
    return {"role":role,"duration_weeks":duration_weeks,"weekly_hours":weekly_hours,"roadmap":tasks}
