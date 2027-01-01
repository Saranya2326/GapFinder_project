# GapFinder AI — GapFinder + Learning Platform + AI Chatbot
**Tagline:** Discover. Learn. Grow.

A full-stack student career platform:
- Create account / login / logout
- Upload college syllabus PDF
- Compare syllabus topics with skills for 12 IT career roles
- View covered, partial and missing skills
- Explore role-based learning resources and courses
- Track completed courses per user
- Generate a starter learning roadmap
- Ask the AI Career Assistant questions about skills, careers and learning plans

## Stack
React + Vite, FastAPI, SQLite, PyMuPDF, optional OpenAI API.

## Requirements
Python 3.10+ and Node.js 18+.

## Windows setup

### Backend
```powershell
cd backend
py -3 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload
```
API: http://127.0.0.1:8000  
Swagger: http://127.0.0.1:8000/docs

### Frontend (new terminal)
```powershell
cd frontend
npm install
npm run dev
```
Open http://localhost:5173

## AI chatbot setup
The chatbot has two modes:
1. If `OPENAI_API_KEY` is configured in `backend/.env`, it uses the OpenAI API.
2. Without a key, it uses a built-in career-help fallback. It is not a generative AI model.

To enable OpenAI, add to `backend/.env`:
```env
OPENAI_API_KEY=your_api_key_here
OPENAI_MODEL=gpt-4.1-mini
```
Keep the key only in the backend `.env`. Never put it in frontend code or commit it to Git.

## Important MVP limitations
- Syllabus matching uses transparent keyword matching, not semantic RAG.
- Scanned/image-only PDFs need OCR; current upload extracts selectable PDF text.
- The roadmap is a starter template, not an AI-generated personalized schedule.
- Course completion is self-reported; certificates are not verified.
- Course links may change; check provider pages for current price and availability.
- Before public deployment: use a strong secret key, HTTPS, rate limiting, email verification, password reset, database backups, and privacy/security review.
