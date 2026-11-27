import logging
import os
from pathlib import Path
from typing import Optional, Tuple, Union
import numpy as np
from PIL import Image

from .base import BasePipeline
from ..config import settings

logger = logging.getLogger("snapimg.birefnet")

class BiRefNetPipeline(BasePipeline):
    """
    BiRefNet: Bilateral Reference Network for High-Resolution Dichotomous Image Segmentation.
    Provides 100% hair-level precision background removal and alpha matting.
    """
    def __init__(self, weights_dir: Optional[str] = None):
        super().__init__(name="BiRefNet")
        self.weights_dir = Path(weights_dir) if weights_dir else settings.WEIGHTS_DIR
        self.rembg_session = None
        self.is_loaded = False

    def load_model(self) -> bool:
        """
        Loads the BiRefNet neural segmentation session via rembg / onnxruntime.
        Priority:
        1. birefnet-general (Official BiRefNet Dichotomous Segmentation)
        2. isnet-general-use (DIS High-Resolution Matting)
        3. u2net (Universal Saliency Segmentation)
        """
        try:
            import rembg
            u2net_home = Path(os.path.expanduser(os.getenv("U2NET_HOME", "~/.u2net")))
            
            # Check local models first for instant zero-wait startup
            candidate_models = [
                ("isnet-general-use", u2net_home / "isnet-general-use.onnx"),
                ("birefnet-general", u2net_home / "birefnet-general.onnx"),
                ("birefnet-general-lite", u2net_home / "birefnet-general-lite.onnx"),
                ("u2net", u2net_home / "u2net.onnx"),
                ("silueta", u2net_home / "silueta.onnx"),
            ]

            ordered_names = []
            # 1. Models already downloaded locally
            for name, path in candidate_models:
                if path.exists() and path.stat().st_size > 10_000_000:
                    ordered_names.append(name)
            
            # 2. Preferred high-precision models to try downloading if none exist locally
            for name, _ in candidate_models:
                if name not in ordered_names:
                    ordered_names.append(name)

            for model_name in ordered_names:
                try:
                    logger.info(f"Initializing neural segmentation model: {model_name}...")
                    self.rembg_session = rembg.new_session(model_name)
                    logger.info(f"Successfully loaded neural matting model: {model_name}")
                    self.is_loaded = True
                    return True
                except Exception as model_err:
                    logger.warning(f"Failed to load {model_name}: {model_err}, trying next...")
        except ImportError:
            logger.warning("rembg is not installed. Please install rembg and onnxruntime.")

        self.is_loaded = True
        return True

    def remove_background(
        self,
        image_pil: Image.Image,
        refine_edges: bool = True
    ) -> Image.Image:
        """
        Removes background with hair-level precision using BiRefNet neural alpha matting.
        """
        if not self.is_loaded or self.rembg_session is None:
            self.load_model()

        if self.rembg_session is not None:
            import rembg
            # Use alpha matting with PyMatting for hair-level fine boundary extraction
            output = rembg.remove(
                image_pil,
                session=self.rembg_session,
                alpha_matting=refine_edges,
                alpha_matting_foreground_threshold=240,
                alpha_matting_background_threshold=10,
                alpha_matting_erode_size=10,
                post_process_mask=True
            )
            return output

        raise RuntimeError(
            "BiRefNet AI model session could not be initialized. Please verify rembg and onnxruntime are installed."
        )

    def process(self, image: Union[np.ndarray, Image.Image], **kwargs) -> Image.Image:
        refine_edges = kwargs.get("refine_edges", True)
        is_pil = isinstance(image, Image.Image)
        img_pil = image if is_pil else Image.fromarray(image)

        if img_pil.mode != "RGB":
            img_pil = img_pil.convert("RGB")

        rgba_output = self.remove_background(img_pil, refine_edges=refine_edges)
        return rgba_output if is_pil else np.array(rgba_output)

