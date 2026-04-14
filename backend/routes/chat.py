from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
import json

from models.chat import PlanRequest, MessageRequest
from services import student_service, chat_service, ai_service

router = APIRouter(prefix="/api/chat", tags=["chat"])


def _sse_stream(generator, session_id: str, student_id: str, save_messages: bool = True):
    """Wrap a content generator into SSE format and persist messages."""
    def event_stream():
        full_content = ""
        try:
            for chunk in generator:
                full_content += chunk
                data = json.dumps({"content": chunk, "done": False}, ensure_ascii=False)
                yield f"data: {data}\n\n"
        except Exception as e:
            error_data = json.dumps({"error": str(e), "done": True}, ensure_ascii=False)
            yield f"data: {error_data}\n\n"
            return

        # Send final message
        done_data = json.dumps(
            {"content": "", "done": True, "full_content": full_content, "session_id": session_id},
            ensure_ascii=False,
        )
        yield f"data: {done_data}\n\n"

        # Persist the assistant message
        if save_messages and full_content:
            chat_service.add_message(session_id, "assistant", full_content)

    return StreamingResponse(event_stream(), media_type="text/event-stream")


@router.post("/plan")
def generate_plan(req: PlanRequest):
    student = student_service.get_student(req.student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    # Create new session
    session = chat_service.create_session(req.student_id, title="Learning Plan")
    chat_service.add_message(session["id"], "user", "请根据我的情况生成一份详细的学习方案。")

    generator = ai_service.stream_plan(student)
    return _sse_stream(generator, session["id"], req.student_id)


@router.post("/message")
def send_message(req: MessageRequest):
    student = student_service.get_student(req.student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    session = chat_service.get_session(req.session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    # Save user message
    chat_service.add_message(req.session_id, "user", req.message)

    # Get updated message history
    messages = chat_service.get_messages(req.session_id)

    generator = ai_service.stream_chat(messages, student)
    return _sse_stream(generator, req.session_id, req.student_id)


@router.get("/sessions/{student_id}")
def get_sessions(student_id: str):
    return chat_service.get_student_sessions(student_id)


@router.get("/history/{session_id}")
def get_history(session_id: str):
    session = chat_service.get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return chat_service.get_messages(session_id)
