from pydantic import BaseModel, Field
from typing import Optional, List

class ProjectModel(BaseModel):
    id: str
    name: str
    path: str

class LessonModel(BaseModel):
    id: Optional[str] = None
    project_id: str
    problem_statement: str
    decision_made: str
    alternative_decisions: Optional[List[str]] = Field(default_factory=list)
    trade_offs: Optional[str] = ""
    future_consequences: Optional[str] = ""
    concept_tags: Optional[List[str]] = Field(default_factory=list)
    difficulty_level: Optional[int] = 1
    repetition_count: Optional[int] = 1

class EventModel(BaseModel):
    id: Optional[str] = None
    event_type: str
    payload: str
