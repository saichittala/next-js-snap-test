import os
from PIL import Image
from typing import Optional, Callable, Dict, Any, Union
import numpy as np

from .base import BasePipeline
from .face_pipeline import FacePipeline
from .upscale_pipeline import UpscalePipeline
from .restore_pipeline import RestorePipeline
from ..utils.image_ops import preserve_skin_texture, match_color_stats, controlled_unsharp_mask

class AIEnhancerPipeline(BasePipeline):
    """
    Unified Remini-style AI Photo Enhancement engine.
    Orchestrates face restoration, multi-scale super-resolution, texture synthesis,
    and adaptive color harmonization.
    """

    def __init__(self, weights_dir: Optional[str] = None):
        super().__init__(name="SnapImg-Remini-Enhancer")
        self.face_pipeline = FacePipeline(weights_dir)
        self.upscale_pipeline = UpscalePipeline(weights_dir)
        self.restore_pipeline = RestorePipeline(weights_dir)

    def load_model(self) -> bool:
        self.face_pipeline.load_model()
        self.upscale_pipeline.load_model()
        self.restore_pipeline.load_model()
        self.is_loaded = True
        return True

    def process(
        self,
        image: Union[np.ndarray, Image.Image],
        mode: str = "full",
        scale: int = 2,
        strength: float = 1.0,
        face_fidelity: float = 0.85,
        progress_cb: Optional[Callable[[int, str], None]] = None,
        **kwargs
    ) -> Union[np.ndarray, Image.Image]:
        """
        Execute enhancement workflow based on mode:
          - 'full': Remini-grade pipeline (denoise -> face restoration -> upscaling -> texture grain preservation).
          - 'face': Dedicated facial restoration focusing on eyes, lips, skin clarity without upscaling.
          - 'upscale': Pure super-resolution (2x, 4x, or HD-to-4K).
          - 'old_photo': Vintage scratch reduction, contrast enhancement, face revival.
          - 'denoise': Artifact & ISO noise suppression.
          - 'deblur': Motion/focus blur removal.
        """
        if not self.is_loaded:
            self.load_model()

        def report(pct: int, msg: str):
            if progress_cb:
                progress_cb(pct, msg)

        is_pil = isinstance(image, Image.Image)
        img_pil = image.convert("RGB") if is_pil else Image.fromarray(image)
        img_np = np.array(img_pil)

        if mode == "face":
            report(20, "Detecting and restoring faces...")
            res_pil = self.face_pipeline.process(img_pil, fidelity=face_fidelity, preserve_texture=True)
            report(100, "Face enhancement complete.")
            return res_pil if is_pil else np.array(res_pil)

        elif mode == "upscale":
            report(20, f"Upscaling image {scale}x...")
            res_pil = self.upscale_pipeline.process(img_pil, scale=scale)
            report(100, f"Upscaling {scale}x complete.")
            return res_pil if is_pil else np.array(res_pil)

        elif mode == "old_photo":
            report(15, "Restoring vintage color and clearing artifacts...")
            restored = self.restore_pipeline.process(img_pil, task="old_photo", strength=strength)
            report(45, "Reconstructing facial details...")
            face_enhanced = self.face_pipeline.process(restored, fidelity=face_fidelity, preserve_texture=True)
            report(75, f"Upscaling {scale}x...")
            upscaled = self.upscale_pipeline.process(face_enhanced, scale=scale)
            report(100, "Vintage restoration complete.")
            return upscaled if is_pil else np.array(upscaled)

        elif mode in ["denoise", "deblur"]:
            report(30, f"Running {mode} algorithm...")
            result = self.restore_pipeline.process(img_pil, task=mode, strength=strength)
            if scale > 1:
                report(70, f"Upscaling {scale}x...")
                result = self.upscale_pipeline.process(result, scale=scale)
            report(100, f"{mode.capitalize()} complete.")
            return result if is_pil else np.array(result)

        # Default 'full' Remini-style studio workflow
        report(10, "Analyzing image structure & lighting...")
        cleaned = self.restore_pipeline.process(img_pil, task="denoise", strength=0.4 * strength)
        report(30, "Reconstructing high-fidelity facial features...")

        face_restored = self.face_pipeline.process(cleaned, fidelity=face_fidelity, preserve_texture=True)
        report(60, f"Executing {scale}x neural super-resolution...")

        upscaled = self.upscale_pipeline.process(face_restored, scale=scale)
        report(85, "Preserving natural skin pores and color harmony...")

        upscaled_np = np.array(upscaled)
        # Blend high-resolution detail while retaining natural skin micro-texture
        target_blend = min(0.92, max(0.80, 0.85 * strength))
        blended_np = preserve_skin_texture(img_np, upscaled_np, blend_strength=target_blend)
        final_np = controlled_unsharp_mask(blended_np, radius=1.0, amount=0.55 * strength, threshold=2)

        report(100, "AI Enhancement complete.")
        return Image.fromarray(final_np) if is_pil else final_np
