from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from agent import run_agent
from approval import get_pending, decide, get_all

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class Chat(BaseModel):
    message: str

@app.get("/")
def home():
    return {"status": "HelpBot backend chal raha hai"}

@app.post("/chat")
def chat(data: Chat):
    return {"reply": run_agent(data.message)}

@app.get("/pending")
def pending():
    return get_pending()

@app.get("/bookings")
def bookings():
    return get_all()

@app.post("/approve/{approval_id}")
def approve(approval_id: str):
    return decide(approval_id, "approved")

@app.post("/reject/{approval_id}")
def reject(approval_id: str):
    return decide(approval_id, "rejected")