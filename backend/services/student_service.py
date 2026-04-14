import os
from utils.json_store import JsonStore
from models.student import StudentCreate, StudentResponse

_BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_store = JsonStore(os.path.join(_BASE_DIR, "data", "students.json"))


def create_student(data: StudentCreate) -> dict:
    student = StudentResponse(**data.model_dump())
    entry = student.model_dump()
    _store.append(entry)
    return entry


def get_student(student_id: str) -> dict | None:
    return _store.find_by_id(student_id)


def list_students() -> list[dict]:
    return _store.read_all()


def update_student(student_id: str, data: StudentCreate) -> dict | None:
    return _store.update(student_id, data.model_dump())


def delete_student(student_id: str) -> bool:
    return _store.delete(student_id)
