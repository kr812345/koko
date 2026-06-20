import json
import logging
from typing import Set
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from app.services.complexity import calculate_complexity
from app.services.hybrid_llm import query_mentorship_api
from app.database.repository import ExperienceRepository

logger = logging.getLogger("koko-websockets")
router = APIRouter()

# Client connection pools
extension_clients: Set[WebSocket] = set()
avatar_clients: Set[WebSocket] = set()

async def broadcast_avatar_state(state: str, message: str = ""):
    """Broadcasts state and text updates to all connected Tauri avatar widgets."""
    payload = json.dumps({"state": state, "message": message})
    if avatar_clients:
        logger.info(f"Broadcasting state '{state}' to {len(avatar_clients)} avatar client(s)")
        for client in list(avatar_clients):
            try:
                await client.send_text(payload)
            except Exception as e:
                logger.error(f"Error broadcasting to avatar client: {e}")
                avatar_clients.remove(client)

@router.websocket("/ws/extension")
async def websocket_extension(websocket: WebSocket):
    await websocket.accept()
    extension_clients.add(websocket)
    logger.info("IDE Context extension connected.")
    try:
        while True:
            data = await websocket.receive_text()
            event = json.loads(data)
            event_type = event.get("type")
            payload = event.get("payload", {})
            
            # Save raw event in Experience Graph
            ExperienceRepository.save_event(event_type, payload)
            
            if event_type == "typing":
                # Compute micro AST complexity dynamically as user types
                file_content = payload.get("content", "")
                lang = payload.get("languageId", "python")
                if file_content:
                    metrics = calculate_complexity(file_content, lang)
                    if metrics["cognitive_complexity"] > 10:
                        await broadcast_avatar_state("Concern", "Nested structures detected. Can we simplify this?")
                        continue
                await broadcast_avatar_state("Coding", "Analyzing active buffer...")
                
            elif event_type == "idle":
                await broadcast_avatar_state("Idle", "Quietly observing.")
                
            elif event_type == "diagnostic_error":
                err_msg = payload.get("message", "Compiler warning found.")
                await broadcast_avatar_state("Concern", f"Diagnostic detected: {err_msg}")
                
            elif event_type == "command_triggered":
                cmd = payload.get("command")
                code = payload.get("selection", "")
                
                await broadcast_avatar_state("Thinking", "Running structural evaluation...")
                
                # Async query to the hybrid LLM API
                explanation = await query_mentorship_api(prompt=code, context_code=code, command_type=cmd)
                
                # Log judgment generated into SQLite Graph
                ExperienceRepository.save_lesson(
                    lesson=dict(
                        project_id="default-project",
                        problem_statement=f"Review of {cmd} trigger",
                        decision_made="Generated architectural advice",
                        trade_offs=explanation
                    )
                )
                
                await broadcast_avatar_state("Celebrating", explanation)
                
    except WebSocketDisconnect:
        extension_clients.remove(websocket)
        logger.info("IDE Context extension disconnected.")

@router.websocket("/ws/avatar")
async def websocket_avatar(websocket: WebSocket):
    await websocket.accept()
    avatar_clients.add(websocket)
    logger.info("Tauri floating avatar client connected.")
    try:
        await websocket.send_text(json.dumps({"state": "Idle", "message": "Koko is listening."}))
        while True:
            # Maintain active connection
            await websocket.receive_text()
    except WebSocketDisconnect:
        avatar_clients.remove(websocket)
        logger.info("Tauri floating avatar client disconnected.")
