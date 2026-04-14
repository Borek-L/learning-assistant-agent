from pydantic import BaseModel, Field
from datetime import datetime
import uuid


class ChatMessage(BaseModel):
    role: str  # "user" | "assistant" | "system"
    content: str


class PlanRequest(BaseModel):
    student_id: str


class MessageRequest(BaseModel):
    student_id: str
    session_id: str
    message: str


class SessionInfo(BaseModel):
    session_id: str
    student_id: str
    created_at: str
    title: str = "New Session"
    message_count: int = 0


class SessionData(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    student_id: str
    created_at: str = Field(default_factory=lambda: datetime.now().strftime("%Y-%m-%d %H:%M"))
    title: str = "New Session"
    messages: list[dict] = Field(default_factory=list)
