import os
from datetime import datetime
import uuid

from utils.json_store import JsonStore
from services import ai_service, student_service, chat_service

_BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_store = JsonStore(os.path.join(_BASE_DIR, "data", "reports.json"))


def generate_report(
    student_id: str,
    session_id: str,
    checked_items: dict[str, list[str]],
    custom_items: dict[str, list[str]],
) -> dict:
    """Generate a learning report and persist it."""
    student = student_service.get_student(student_id)
    if not student:
        raise ValueError(f"Student {student_id} not found")

    # Get plan summary from first assistant message
    messages = chat_service.get_messages(session_id)
    plan_summary = ""
    for msg in messages:
        if msg["role"] == "assistant":
            content = msg["content"]
            plan_summary = content[:300] + "..." if len(content) > 300 else content
            break

    progress_data = {
        "预设完成项": checked_items,
        "自定义补充项": custom_items,
    }

    text_part, report_data = ai_service.generate_report_analysis(
        student, plan_summary, progress_data
    )

    report_entry = {
        "id": str(uuid.uuid4()),
        "student_id": student_id,
        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M"),
        "student_info": {
            "grade": student.get("grade", ""),
            "subject_group": student.get("subject_group", ""),
            "weak_subjects": student.get("weak_subjects", ""),
            "current_level": student.get("current_level", ""),
            "goal": student.get("goal", ""),
        },
        "progress_input": checked_items,
        "custom_items": custom_items,
        "report_data": report_data,
        "report_text": text_part,
    }
    _store.append(report_entry)
    return report_entry


def get_student_reports(student_id: str) -> list[dict]:
    return _store.find_by_field("student_id", student_id)


def get_report(report_id: str) -> dict | None:
    return _store.find_by_id(report_id)
