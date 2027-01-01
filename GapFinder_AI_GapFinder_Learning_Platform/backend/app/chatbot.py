from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from .auth import get_current_user
from .config import OPENAI_API_KEY, OPENAI_MODEL
from .knowledge_base import ROLE_SKILLS

router = APIRouter(prefix="/api/chat", tags=["AI Career Assistant"])

class ChatBody(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    role: str | None = None
    history: list[dict] = Field(default_factory=list, max_length=12)

SYSTEM_PROMPT = """You are GapFinder AI Career Assistant, a helpful mentor for college students.
Help with IT career roles, syllabus skill gaps, learning roadmaps, course selection,
projects, interview preparation and beginner-friendly explanations.
Be honest. Do not guarantee jobs, salaries or certificates. Explain that course prices
and availability must be checked with providers. Keep answers clear and actionable.
If the user asks something unrelated, politely guide them back to career learning."""

def fallback_reply(message: str, role: str | None):
    msg = message.lower()
    chosen = role if role in ROLE_SKILLS else "AI Engineer"
    skills = ", ".join(ROLE_SKILLS[chosen][:7])
    if any(k in msg for k in ["roadmap", "plan", "where to start", "start learning"]):
        return (f"For **{chosen}**, start with these foundations: {skills}. "
                "Study one topic at a time, practise with a small project each week, "
                "and keep your GitHub portfolio updated. Choose a realistic weekly schedule "
                "and revise what you learn.")
    if any(k in msg for k in ["course", "learn", "resources", "youtube"]):
        return (f"For **{chosen}**, focus on: {skills}. Open the Learning Hub, select this role, "
                "and explore the listed learning resources. Check each provider for current "
                "course access, pricing and certificate conditions.")
    if any(k in msg for k in ["skill", "missing", "gap", "syllabus"]):
        return (f"For **{chosen}**, important skills include: {skills}. Upload a text-based "
                "syllabus PDF and run Skill Gap Analysis to compare your syllabus with this "
                "starter skill list. Keyword matching can miss equivalent topics, so review results.")
    if any(k in msg for k in ["project", "portfolio"]):
        return (f"A good beginner portfolio project for **{chosen}** should solve a clear problem, "
                "include a README, screenshots, clean code and a short demo. Start small, then add "
                "one advanced feature after the basic version works.")
    return (f"I'm GapFinder AI's career assistant. I can help with **{chosen}**, skill gaps, courses, "
            "learning plans, projects and interview preparation. Tell me your current skill level "
            "and what you want to achieve next.")

@router.post("")
def chat(body: ChatBody, user=Depends(get_current_user)):
    if OPENAI_API_KEY:
        try:
            from openai import OpenAI
            client = OpenAI(api_key=OPENAI_API_KEY)
            messages = [{"role":"system","content":SYSTEM_PROMPT}]
            if body.role:
                messages.append({"role":"system","content":f"User's selected career role: {body.role}"})
            for item in body.history[-10:]:
                if item.get("role") in ("user","assistant") and isinstance(item.get("content"), str):
                    messages.append({"role":item["role"],"content":item["content"][:4000]})
            messages.append({"role":"user","content":body.message})
            response = client.chat.completions.create(
                model=OPENAI_MODEL,
                messages=messages,
                temperature=0.4,
                max_tokens=700
            )
            answer = response.choices[0].message.content or "I could not generate a response. Please try again."
            return {"answer":answer,"mode":"openai"}
        except Exception:
            # Do not expose API keys or provider internals to the browser.
            return {"answer":fallback_reply(body.message, body.role),
                    "mode":"fallback","notice":"AI provider unavailable; showing built-in guidance."}
    return {"answer":fallback_reply(body.message, body.role),"mode":"fallback",
            "notice":"Add OPENAI_API_KEY in backend/.env to enable generative AI responses."}
