import base64, hashlib, hmac, json, secrets, time
from fastapi import APIRouter, Header, HTTPException, Depends
from pydantic import BaseModel, EmailStr, Field
from .config import AUTH_SECRET_KEY
from .database import get_connection

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

class SignupBody(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)

class LoginBody(BaseModel):
    email: EmailStr
    password: str

def hash_password(password):
    salt = secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, 310000)
    return base64.urlsafe_b64encode(salt).decode() + "$" + base64.urlsafe_b64encode(digest).decode()

def verify_password(password, stored):
    try:
        salt_text, digest_text = stored.split("$", 1)
        salt = base64.urlsafe_b64decode(salt_text)
        expected = base64.urlsafe_b64decode(digest_text)
        actual = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, 310000)
        return hmac.compare_digest(actual, expected)
    except Exception:
        return False

def create_token(user_id):
    payload = {"user_id": user_id, "expires": int(time.time()) + 7 * 24 * 60 * 60}
    encoded = base64.urlsafe_b64encode(json.dumps(payload).encode()).decode().rstrip("=")
    signature = hmac.new(AUTH_SECRET_KEY.encode(), encoded.encode(), hashlib.sha256).hexdigest()
    return encoded + "." + signature

def get_current_user(authorization: str | None = Header(default=None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Please login to continue")
    try:
        encoded, signature = authorization[7:].split(".", 1)
        expected = hmac.new(AUTH_SECRET_KEY.encode(), encoded.encode(), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(signature, expected):
            raise ValueError("Invalid signature")
        padded = encoded + "=" * (-len(encoded) % 4)
        payload = json.loads(base64.urlsafe_b64decode(padded))
        if payload["expires"] < int(time.time()):
            raise HTTPException(status_code=401, detail="Session expired. Please login again.")
        with get_connection() as conn:
            row = conn.execute("SELECT id,name,email FROM users WHERE id=?", (payload["user_id"],)).fetchone()
        if not row:
            raise HTTPException(status_code=401, detail="User not found")
        return dict(row)
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid session")

@router.post("/signup")
def signup(body: SignupBody):
    name, email = body.name.strip(), str(body.email).lower().strip()
    if len(name) < 2:
        raise HTTPException(status_code=400, detail="Enter your name")
    with get_connection() as conn:
        if conn.execute("SELECT id FROM users WHERE email=?", (email,)).fetchone():
            raise HTTPException(status_code=409, detail="Email already registered. Please login.")
        cur = conn.execute("INSERT INTO users(name,email,password_hash) VALUES(?,?,?)",
                           (name, email, hash_password(body.password)))
        user_id = cur.lastrowid
    return {"message":"Account created", "access_token":create_token(user_id),
            "token_type":"bearer", "user":{"id":user_id,"name":name,"email":email}}

@router.post("/login")
def login(body: LoginBody):
    email = str(body.email).lower().strip()
    with get_connection() as conn:
        row = conn.execute("SELECT * FROM users WHERE email=?", (email,)).fetchone()
    if not row or not verify_password(body.password, row["password_hash"]):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    return {"message":"Login successful", "access_token":create_token(row["id"]),
            "token_type":"bearer", "user":{"id":row["id"],"name":row["name"],"email":row["email"]}}

@router.get("/me")
def me(user=Depends(get_current_user)):
    return {"user": user}
