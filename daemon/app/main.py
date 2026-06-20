from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database.db import init_db
from app.api.websockets import router as ws_router
from app.api.endpoints import router as api_router
import logging

logger = logging.getLogger("koko-main")

app = FastAPI(
    title=settings.PROJECT_NAME,
    version="0.1.0",
    description="Local Agent Brain and Context coordinator for Koko"
)

# Allow Cross-Origin resource sharing (CORS) for Tauri desktop window calls
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Startup routine
@app.on_event("startup")
def startup_event():
    init_db()
    logger.info(f"{settings.PROJECT_NAME} running on port {settings.PORT}.")

# Attach REST and WebSockets routers
app.include_router(ws_router)
app.include_router(api_router)
