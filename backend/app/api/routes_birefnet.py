import os
import uuid
import asyncio
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, BackgroundTasks
from fastapi.responses import FileResponse, JSONResponse
from starlette.concurrency import run_in_threadpool
from PIL import Image
import io

from app.config import settings
from app.pipelines.birefnet_pipeline import BiRefNetPipeline
from app.core.jobs import job_manager
from app.utils.image_ops import create_transparent_png

router = APIRouter(prefix="/api/v1", tags=["Background Removal"])

birefnet_pipeline = BiRefNetPipeline(settings.WEIGHTS_DIR)

def hex_to_rgb(hex_str: str):
    hex_str = hex_str.lstrip("#")
    if len(hex_str) == 3:
        hex_str = "".join([c * 2 for c in hex_str])
    if len(hex_str) == 6:
        return tuple(int(hex_str[i:i+2], 16) for i in (0, 2, 4))
    return None

@router.post("/remove-bg")
async def remove_background(
    file: UploadFile = File(...),
    bg_color: str = Form("transparent"),
    refine_edges: bool = Form(True),
    async_mode: bool = Form(False),
    background_tasks: BackgroundTasks = None
):
    """
    Remove image background using BiRefNet.
    Outputs transparent PNG or composited background color.
    """
    # Validate mime
    if file.content_type not in ["image/jpeg", "image/png", "image/webp"]:
        raise HTTPException(status_code=400, detail="Only JPG, PNG, and WebP images are supported.")

    file_bytes = await file.read()
    if len(file_bytes) > settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024:
        raise HTTPException(status_code=400, detail=f"File exceeds maximum size of {settings.MAX_UPLOAD_SIZE_MB}MB.")

    try:
        input_image = Image.open(io.BytesIO(file_bytes))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid image file: {str(e)}")

    output_filename = f"nobg_{uuid.uuid4().hex[:12]}.png"
    output_path = os.path.join(settings.OUTPUTS_DIR, output_filename)

    color_tuple = None
    if bg_color and bg_color.lower() != "transparent":
        color_tuple = hex_to_rgb(bg_color)

    if not async_mode:
        # Synchronous execution
        try:
            rgba_image = await run_in_threadpool(birefnet_pipeline.process, input_image, refine_edges=refine_edges)
            if color_tuple:
                # Composite onto solid color background
                bg_img = Image.new("RGBA", rgba_image.size, color_tuple + (255,))
                bg_img.paste(rgba_image, (0, 0), rgba_image)
                rgba_image = bg_img.convert("RGB")

            rgba_image.save(output_path, format="PNG", optimize=True)

            return JSONResponse({
                "status": "success",
                "filename": output_filename,
                "url": f"/api/v1/outputs/{output_filename}",
                "width": rgba_image.width,
                "height": rgba_image.height
            })
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Background removal failed: {str(e)}")
    else:
        # Asynchronous job execution
        job_id = job_manager.create_job()

        def process_job():
            try:
                job_manager.update_job(job_id, status="processing", progress=20, message="Executing BiRefNet segmentation...")
                rgba_image = birefnet_pipeline.process(input_image, refine_edges=refine_edges)
                job_manager.update_job(job_id, progress=70, message="Rendering transparent PNG composite...")

                if color_tuple:
                    bg_img = Image.new("RGBA", rgba_image.size, color_tuple + (255,))
                    bg_img.paste(rgba_image, (0, 0), rgba_image)
                    rgba_image = bg_img.convert("RGB")

                rgba_image.save(output_path, format="PNG", optimize=True)
                job_manager.update_job(
                    job_id,
                    status="completed",
                    progress=100,
                    message="Background removal complete.",
                    result={
                        "filename": output_filename,
                        "url": f"/api/v1/outputs/{output_filename}",
                        "width": rgba_image.width,
                        "height": rgba_image.height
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
