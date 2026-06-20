import asyncio
import sqlite3
import json
import logging
from typing import Set
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from pydantic import BaseModel

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("koko-daemon")

app = FastAPI(title="Koko Local Brain Daemon")

# Client connection pools
extension_clients: Set[WebSocket] = set()
avatar_clients: Set[WebSocket] = set()

# Initialize SQLite database schema
DB_FILE = "experience_graph.db"

def init_db():
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    
    # Projects table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS projects (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        path TEXT NOT NULL
    )
    """)
    
    # Experience Lessons table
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
        difficulty_level INTEGER,
        repetition_count INTEGER DEFAULT 1,
        FOREIGN KEY(project_id) REFERENCES projects(id)
    )
    """)
    
    # Event Logs table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS engineering_events (
        id TEXT PRIMARY KEY,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        event_type TEXT NOT NULL,
        payload TEXT NOT NULL
    )
    """)
    
    conn.commit()
    conn.close()
    logger.info("Initialized Koko Experience Graph database schema.")

init_db()

# Broadcast helper to send avatar states to Tauri GUI
async def broadcast_avatar_state(state: str, message: str = ""):
    payload = json.dumps({"state": state, "message": message})
    if avatar_clients:
        logger.info(f"Broadcasting avatar state '{state}' to {len(avatar_clients)} client(s)")
        await asyncio.gather(*[client.send_text(payload) for client in avatar_clients])

@app.get("/")
def read_root():
    return {"status": "running", "avatar_connections": len(avatar_clients), "extension_connections": len(extension_clients)}

@app.websocket("/ws/extension")
async def websocket_extension(websocket: WebSocket):
    await websocket.accept()
    extension_clients.add(websocket)
    logger.info("VS Code Extension connected to Koko Daemon.")
    try:
        while True:
            data = await websocket.receive_text()
            event = json.loads(data)
            logger.info(f"Received IDE event: {event.get('type')}")
            
            # Simple heuristic processing to trigger avatar state changes
            event_type = event.get("type")
            payload = event.get("payload", {})
            
            if event_type == "typing":
                await broadcast_avatar_state("Coding", "User is coding...")
            elif event_type == "idle":
                await broadcast_avatar_state("Idle", "User paused.")
            elif event_type == "diagnostic_error":
                message = payload.get("message", "We found an issue. Let's fix this.")
                await broadcast_avatar_state("Concern", message)
            elif event_type == "build_success":
                await broadcast_avatar_state("Celebrating", "Nice optimization / build succeeded!")
                
    except WebSocketDisconnect:
        extension_clients.remove(websocket)
        logger.info("VS Code Extension disconnected from Koko Daemon.")

@app.websocket("/ws/avatar")
async def websocket_avatar(websocket: WebSocket):
    await websocket.accept()
    avatar_clients.add(websocket)
    logger.info("Tauri Desktop Avatar connected to Koko Daemon.")
    try:
        # Send initial idle state
        await websocket.send_text(json.dumps({"state": "Idle", "message": "Koko is ready."}))
        while True:
            # Maintain connection, handle messages from avatar if any
            await websocket.receive_text()
    except WebSocketDisconnect:
        avatar_clients.remove(websocket)
        logger.info("Tauri Desktop Avatar disconnected from Koko Daemon.")

class ReflectionPayload(BaseModel):
    project_id: str
    problem: str
    decision: str
    alternatives: str
    trade_offs: str

@app.post("/api/reflection")
def submit_reflection(payload: ReflectionPayload):
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    import uuid
    lesson_id = str(uuid.uuid4())
    cursor.execute("""
    INSERT INTO experience_lessons (id, project_id, problem_statement, decision_made, alternative_decisions, trade_offs)
    VALUES (?, ?, ?, ?, ?, ?)
    """, (lesson_id, payload.project_id, payload.problem, payload.decision, payload.alternatives, payload.trade_offs))
    conn.commit()
    conn.close()
    return {"status": "saved", "lesson_id": lesson_id}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=4949)
