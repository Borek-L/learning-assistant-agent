from fastapi import APIRouter, HTTPException

from models.student import StudentCreate
from services import student_service

router = APIRouter(prefix="/api/students", tags=["students"])


@router.post("", status_code=201)
def create_student(data: StudentCreate):
    return student_service.create_student(data)


@router.get("")
def list_students():
    return student_service.list_students()


@router.get("/{student_id}")
def get_student(student_id: str):
    student = student_service.get_student(student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return student


@router.put("/{student_id}")
def update_student(student_id: str, data: StudentCreate):
    result = student_service.update_student(student_id, data)
    if not result:
        raise HTTPException(status_code=404, detail="Student not found")
    return result


@router.delete("/{student_id}", status_code=204)
def delete_student(student_id: str):
    if not student_service.delete_student(student_id):
        raise HTTPException(status_code=404, detail="Student not found")
