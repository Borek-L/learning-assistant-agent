from fastapi import APIRouter, Query

from config import PROGRESS_ITEMS, get_filtered_subjects

router = APIRouter(prefix="/api/progress", tags=["progress"])


@router.get("/config")
def get_progress_config(subject_group: str = Query(default="")):
    """Return knowledge point checklist, optionally filtered by subject group."""
    if not subject_group:
        return PROGRESS_ITEMS

    subjects = get_filtered_subjects(subject_group)
    return {s: PROGRESS_ITEMS[s] for s in subjects if s in PROGRESS_ITEMS}
