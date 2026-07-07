from fastapi import FastAPI

from app.api.auth import router as auth_router
from app.api.subject import router as subject_router
from app.api.unit import router as unit_router
from app.api.subtopic import router as subtopic_router
from app.api.lesson import router as lesson_router
from app.api.lesson_progress import router as lesson_progress_router
from app.api.dashboard import router as dashboard_router
from app.api.bookmark import router as bookmark_router
from app.api.mcq import router as mcq_router
from app.api.mcq_attempt import router as mcq_attempt_router
from app.api.student_profile import router as profile_router

app = FastAPI(
    title="OfficerIQ Backend API",
    version="1.0.0"
)

app.include_router(auth_router)
app.include_router(subject_router)
app.include_router(unit_router)
app.include_router(subtopic_router)
app.include_router(lesson_router)
app.include_router(lesson_progress_router)
app.include_router(dashboard_router)
app.include_router(bookmark_router)
app.include_router(mcq_router)
app.include_router(mcq_attempt_router)
app.include_router(profile_router)


@app.get("/")
def root():
    return {
        "message": "OfficerIQ Backend Running"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy"
    }