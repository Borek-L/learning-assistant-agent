from pydantic import BaseModel, Field
from datetime import datetime
import uuid


class SubjectReport(BaseModel):
    name: str
    completion_rate: float = 0.0
    mastery_level: float = 0.0


class ReportData(BaseModel):
    subjects: list[SubjectReport] = Field(default_factory=list)
    overall_completion: float = 0.0
    trend: str = "稳定"


class ReportGenerateRequest(BaseModel):
    student_id: str
    session_id: str
    checked_items: dict[str, list[str]] = Field(default_factory=dict)
    custom_items: dict[str, list[str]] = Field(default_factory=dict)


class ReportEntry(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    student_id: str
    timestamp: str = Field(default_factory=lambda: datetime.now().strftime("%Y-%m-%d %H:%M"))
    student_info: dict = Field(default_factory=dict)
    progress_input: dict[str, list[str]] = Field(default_factory=dict)
    custom_items: dict[str, list[str]] = Field(default_factory=dict)
    report_data: dict = Field(default_factory=dict)
    report_text: str = ""
