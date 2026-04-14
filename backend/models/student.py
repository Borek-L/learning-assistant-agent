from pydantic import BaseModel, Field
from datetime import datetime
import uuid


class StudentCreate(BaseModel):
    grade: str = Field(..., description="年级: 高一/高二/高三")
    subject_group: str = Field(..., description="选科组合: 物化生/物化地/物化政/历地政/历生政/其他")
    weak_subjects: str = Field(default="无明显薄弱", description="薄弱科目")
    current_level: str = Field(default="中等", description="当前水平")
    goal: str = Field(..., description="学习目标")


class StudentResponse(StudentCreate):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: str = Field(default_factory=lambda: datetime.now().strftime("%Y-%m-%d %H:%M"))
