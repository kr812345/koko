import sqlite3
from contextlib import contextmanager
from app.config import settings
import logging

logger = logging.getLogger("koko-db")

@contextmanager
def get_db_connection():
    conn = sqlite3.connect(settings.DB_PATH)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
    finally:
        conn.close()

def init_db():
    with get_db_connection() as conn:
        cursor = conn.cursor()
        
        # Projects table
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS projects (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            path TEXT NOT NULL
        )
        """)
        
        # Experience lessons
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS experience_lessons (
            id TEXT PRIMARY KEY,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            project_id TEXT,
            problem_statement TEXT NOT NULL,
            decision_made TEXT NOT NULL,
            alternative_decisions TEXT,
            trade_offs TEXT,
            future_consequences TEXT,
            concept_tags TEXT,
            difficulty_level INTEGER DEFAULT 1,
            repetition_count INTEGER DEFAULT 1,
            FOREIGN KEY(project_id) REFERENCES projects(id)
        )
        """)
        
        # Event tracking logs
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS engineering_events (
            id TEXT PRIMARY KEY,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            event_type TEXT NOT NULL,
            payload TEXT NOT NULL
        )
        """)
        
        conn.commit()
    logger.info("Experience Graph SQLite Schema initialized successfully.")
