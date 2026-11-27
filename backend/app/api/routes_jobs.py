import os
from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse, JSONResponse

from app.config import settings
from app.core.jobs import job_manager

router = APIRouter(prefix="/api/v1", tags=["Jobs & Outputs"])

@router.get("/jobs/{job_id}")
async def get_job_status(job_id: str):
    """
    Poll processing status of an asynchronous enhancement or background removal job.
    """
    job = job_manager.get_job(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found or expired.")
    return JSONResponse(job)

@router.api_route("/outputs/{filename}", methods=["GET", "HEAD"])
async def get_output_file(filename: str):
    """
    Download a processed result file.
    """
    # Basic directory traversal protection
    safe_name = os.path.basename(filename)
    file_path = os.path.join(settings.OUTPUTS_DIR, safe_name)

    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File not found.")

    media_type = "image/png" if safe_name.endswith(".png") else "image/jpeg"
    return FileResponse(file_path, media_type=media_type, filename=safe_name)
