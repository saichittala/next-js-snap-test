import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import settings
from app.api.routes_birefnet import router as birefnet_router
from app.api.routes_enhance import router as enhance_router
from app.api.routes_jobs import router as jobs_router
from app.core.device import get_device_info

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: ensure directories exist and log device acceleration
    os.makedirs(settings.WEIGHTS_DIR, exist_ok=True)
    os.makedirs(settings.OUTPUTS_DIR, exist_ok=True)
    os.makedirs(settings.UPLOADS_DIR, exist_ok=True)
    dev_info = get_device_info()
    print(f"[SnapImg AI] Initialized engine on device: {dev_info['primary']} (Precision: {dev_info['precision']})")
    yield
    # Shutdown cleanup if needed
    print("[SnapImg AI] Shutdown complete.")

app = FastAPI(
    title="SnapImg AI Photo Enhancement & Background Removal Engine",
    description="Production-grade, self-hosted, open-source AI image enhancement and background removal API.",
    version="1.0.0",
    lifespan=lifespan
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)(:[0-9]+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount routes
app.include_router(birefnet_router)
app.include_router(enhance_router)
app.include_router(jobs_router)

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "snapimg-ai-engine",
        "device": get_device_info(),
        "version": "1.0.0"
    }
