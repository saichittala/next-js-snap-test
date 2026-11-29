import os
import uuid
import io
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, BackgroundTasks
from fastapi.responses import JSONResponse
from starlette.concurrency import run_in_threadpool
from PIL import Image

from app.config import settings
from app.pipelines.enhancer_pipeline import AIEnhancerPipeline
from app.core.jobs import job_manager

router = APIRouter(prefix="/api/v1", tags=["AI Image Enhancement"])

enhancer_pipeline = AIEnhancerPipeline(settings.WEIGHTS_DIR)

@router.post("/enhance")
async def enhance_image(
    file: UploadFile = File(...),
    mode: str = Form("full"),           # 'full', 'face', 'upscale', 'old_photo', 'denoise', 'deblur'
    scale: int = Form(2),               # 1, 2, 4
    strength: float = Form(1.0),        # 0.0 to 1.0
    face_fidelity: float = Form(0.85),  # 0.0 to 1.0
    async_mode: bool = Form(False),
    background_tasks: BackgroundTasks = None
):
    """
    Enhance, restore, and upscale images with Remini-inspired AI pipeline.
    """
    if file.content_type not in ["image/jpeg", "image/png", "image/webp"]:
        raise HTTPException(status_code=400, detail="Only JPG, PNG, and WebP images are supported.")

    file_bytes = await file.read()
    if len(file_bytes) > settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024:
        raise HTTPException(status_code=400, detail=f"File exceeds maximum size of {settings.MAX_UPLOAD_SIZE_MB}MB.")

    try:
        input_image = Image.open(io.BytesIO(file_bytes))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid image file: {str(e)}")

    orig_width, orig_height = input_image.size
    output_filename = f"enhanced_{uuid.uuid4().hex[:12]}.png"
    output_path = os.path.join(settings.OUTPUTS_DIR, output_filename)

    if not async_mode:
        try:
            enhanced = await run_in_threadpool(
                enhancer_pipeline.process,
                input_image,
                mode=mode,
                scale=scale,
                strength=strength,
                face_fidelity=face_fidelity
            )
            enhanced.save(output_path, format="PNG", quality=95)

            return JSONResponse({
                "status": "success",
                "filename": output_filename,
                "url": f"/api/v1/outputs/{output_filename}",
                "original_width": orig_width,
                "original_height": orig_height,
                "width": enhanced.width,
                "height": enhanced.height,
                "mode": mode,
                "scale": scale
            })
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Image enhancement failed: {str(e)}")
    else:
        job_id = job_manager.create_job()

        def process_job():
            def progress_callback(pct: int, msg: str):
                job_manager.update_job(job_id, status="processing", progress=pct, message=msg)

            try:
                enhanced = enhancer_pipeline.process(
                    input_image,
                    mode=mode,
                    scale=scale,
                    strength=strength,
                    face_fidelity=face_fidelity,
                    progress_cb=progress_callback
                )
                enhanced.save(output_path, format="PNG", quality=95)

                job_manager.update_job(
                    job_id,
                    status="completed",
                    progress=100,
                    message="Enhancement complete.",
                    result={
                        "filename": output_filename,
                        "url": f"/api/v1/outputs/{output_filename}",
                        "original_width": orig_width,
                        "original_height": orig_height,
                        "width": enhanced.width,
                        "height": enhanced.height,
                        "mode": mode,
                        "scale": scale
                    }
                )
            except Exception as e:
                job_manager.update_job(job_id, status="failed", message=str(e))

        background_tasks.add_task(process_job)

        return JSONResponse({
            "status": "queued",
            "job_id": job_id,
            "poll_url": f"/api/v1/jobs/{job_id}"
        })
