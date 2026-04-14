from fastapi import APIRouter, HTTPException

from models.report import ReportGenerateRequest
from services import report_service

router = APIRouter(prefix="/api/reports", tags=["reports"])


@router.post("/generate")
def generate_report(req: ReportGenerateRequest):
    try:
        return report_service.generate_report(
            student_id=req.student_id,
            session_id=req.session_id,
            checked_items=req.checked_items,
            custom_items=req.custom_items,
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Report generation failed: {e}")


@router.get("/{student_id}")
def get_student_reports(student_id: str):
    return report_service.get_student_reports(student_id)


@router.get("/detail/{report_id}")
def get_report_detail(report_id: str):
    report = report_service.get_report(report_id)
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    return report
