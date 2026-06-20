from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.database.repository import ExperienceRepository
from app.database.models import LessonModel, ProjectModel
from app.services.voice import voice_manager
from app.services.hybrid_llm import query_mentorship_api
from app.api.websockets import broadcast_avatar_state
import asyncio

router = APIRouter()

class VoiceTriggerResponse(BaseModel):
    query: str
    response: str

@router.post("/api/project")
def add_project(project: ProjectModel):
    ExperienceRepository.save_project(project)
    return {"status": "success", "project_id": project.id}

@router.post("/api/reflection")
def save_reflection(lesson: LessonModel):
    try:
        lesson_id = ExperienceRepository.save_lesson(lesson)
        return {"status": "success", "lesson_id": lesson_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/api/lessons/{project_id}")
def get_lessons(project_id: str):
    return {"project_id": project_id, "lessons": ExperienceRepository.get_lessons_by_project(project_id)}

@router.get("/api/repeated-mistakes")
def get_mistakes():
    return {"repeated_mistakes": ExperienceRepository.get_repeated_mistakes()}

@router.post("/api/voice-trigger", response_model=VoiceTriggerResponse)
async def trigger_voice():
    """
    Simulates manual Push-to-Talk action.
    Captures input, queries the mentor, and updates Koko's visual speech.
    """
    # 1. Capture microphone transcribed query
    query = voice_manager.handle_manual_ptt(duration_sec=2.0)
    
    # 2. Update visual mood to Thinking
    await broadcast_avatar_state("Thinking", f"Processing voice command: '{query}'...")
    
    # 3. Offload task to Mentorship Engine
    explanation = await query_mentorship_api(prompt=query, command_type="explain")
    
    # 4. Stream response and update mood to Celebrating / Teaching
    await broadcast_avatar_state("Celebrating", explanation)
    
    return VoiceTriggerResponse(query=query, response=explanation)
