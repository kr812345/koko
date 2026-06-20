import json
import uuid
from typing import List, Optional
from app.database.db import get_db_connection
from app.database.models import ProjectModel, LessonModel, EventModel

class ExperienceRepository:
    
    @staticmethod
    def save_project(project: ProjectModel):
        with get_db_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
            INSERT INTO projects (id, name, path)
            VALUES (?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET name=excluded.name, path=excluded.path
            """, (project.id, project.name, project.path))
            conn.commit()

    @staticmethod
    def save_lesson(lesson: LessonModel) -> str:
        lesson_id = lesson.id or str(uuid.uuid4())
        with get_db_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
            INSERT INTO experience_lessons (
                id, project_id, problem_statement, decision_made, 
                alternative_decisions, trade_offs, future_consequences, 
                concept_tags, difficulty_level, repetition_count
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                lesson_id, 
                lesson.project_id, 
                lesson.problem_statement, 
                lesson.decision_made,
                json.dumps(lesson.alternative_decisions), 
                lesson.trade_offs, 
                lesson.future_consequences,
                json.dumps(lesson.concept_tags), 
                lesson.difficulty_level, 
                lesson.repetition_count
            ))
            conn.commit()
        return lesson_id

    @staticmethod
    def save_event(event_type: str, payload: dict) -> str:
        event_id = str(uuid.uuid4())
        with get_db_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
            INSERT INTO engineering_events (id, event_type, payload)
            VALUES (?, ?, ?)
            """, (event_id, event_type, json.dumps(payload)))
            conn.commit()
        return event_id

    @staticmethod
    def get_lessons_by_project(project_id: str) -> List[dict]:
        with get_db_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM experience_lessons WHERE project_id = ?", (project_id,))
            rows = cursor.fetchall()
            return [dict(row) for row in rows]
            
    @staticmethod
    def get_repeated_mistakes() -> List[dict]:
        with get_db_connection() as conn:
            cursor = conn.cursor()
            # Select lessons tagged with higher repetition count representing common pitfalls
            cursor.execute("SELECT * FROM experience_lessons WHERE repetition_count > 1 ORDER BY repetition_count DESC")
            rows = cursor.fetchall()
            return [dict(row) for row in rows]
