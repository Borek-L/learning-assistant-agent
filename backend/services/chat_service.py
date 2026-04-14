import os
import uuid
from datetime import datetime

from utils.json_store import JsonStore

_BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_store = JsonStore(os.path.join(_BASE_DIR, "data", "conversations.json"))


def create_session(student_id: str, title: str = "New Session") -> dict:
    session = {
        "id": str(uuid.uuid4()),
        "student_id": student_id,
        "created_at": datetime.now().strftime("%Y-%m-%d %H:%M"),
        "title": title,
        "messages": [],
    }
    _store.append(session)
    return session


def get_session(session_id: str) -> dict | None:
    return _store.find_by_id(session_id)


def get_student_sessions(student_id: str) -> list[dict]:
    sessions = _store.find_by_field("student_id", student_id)
    # Return without messages for list view
    return [
        {
            "session_id": s["id"],
            "student_id": s["student_id"],
            "created_at": s["created_at"],
            "title": s.get("title", "New Session"),
            "message_count": len(s.get("messages", [])),
        }
        for s in sessions
    ]


def add_message(session_id: str, role: str, content: str):
    session = _store.find_by_id(session_id)
    if session is None:
        return
    session["messages"].append({"role": role, "content": content})
    _store.update(session_id, {"messages": session["messages"]})


def get_messages(session_id: str) -> list[dict]:
    session = _store.find_by_id(session_id)
    if session is None:
        return []
    return session.get("messages", [])


def update_session_title(session_id: str, title: str):
    _store.update(session_id, {"title": title})
