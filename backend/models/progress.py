from pydantic import BaseModel, Field


class ProgressSubmit(BaseModel):
    student_id: str
    checked_items: dict[str, list[str]] = Field(default_factory=dict)
    custom_items: dict[str, list[str]] = Field(default_factory=dict)
