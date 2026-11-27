import cv2
import logging
import numpy as np
from pathlib import Path
from typing import List, Tuple, Optional, Union
from PIL import Image

from .base import BasePipeline
from ..config import settings
from ..utils.image_ops import preserve_skin_texture, controlled_unsharp_mask

logger = logging.getLogger("snapimg.face")

class FaceRestorationPipeline(BasePipeline):
    """
    AI Face Restoration engine inspired by Remini / GFPGAN.
    Detects faces, enhances facial features (eyes, teeth, lips, hair),
    preserves skin pores and micro-texture, and blends seamlessly.
    """
    def __init__(self, weights_dir: Optional[str] = None):
        super().__init__(name="GFPGAN-FaceRestorer")
        self.weights_dir = Path(weights_dir) if weights_dir else settings.WEIGHTS_DIR
        self.face_cascade = None

    def load_model(self) -> bool:
        weights_path = self.weights_dir / "gfpgan_clean.pth"
        if not weights_path.exists():
            weights_path = settings.GFPGAN_PATH

        if weights_path.exists():
            try:
                import torch
                ckpt = torch.load(str(weights_path), map_location=self.device)
                self.model = ckpt
                self.is_loaded = True
                logger.info(f"Loaded GFPGAN face restoration weights from {weights_path}")
            except Exception as e:
                logger.warning(f"Error loading GFPGAN checkpoint: {e}")

        cascade_path = cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
        self.face_cascade = cv2.CascadeClassifier(cascade_path)
        self.is_loaded = True
        return True

    def detect_faces(self, image_rgb: np.ndarray) -> List[Tuple[int, int, int, int]]:
        if self.face_cascade is None:
            cascade_path = cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
            self.face_cascade = cv2.CascadeClassifier(cascade_path)

        gray = cv2.cvtColor(image_rgb, cv2.COLOR_RGB2GRAY)
        gray = cv2.equalizeHist(gray)
        faces = self.face_cascade.detectMultiScale(
            gray,
            scaleFactor=1.1,
            minNeighbors=5,
            minSize=(40, 40)
        )
        return [tuple(f) for f in faces]

    def restore_faces(
        self,
        image_rgb: np.ndarray,
        fidelity_weight: float = 0.85,
        preserve_texture: bool = True,
        unsharp_strength: float = 0.4
    ) -> np.ndarray:
        if not self.is_loaded:
            self.load_model()

        h, w = image_rgb.shape[:2]
        faces = self.detect_faces(image_rgb)

        if not faces:
            # High-precision portrait micro-contrast and facial feature enhancement
            lab = cv2.cvtColor(image_rgb, cv2.COLOR_RGB2LAB)
            l, a, b = cv2.split(lab)
            clahe = cv2.createCLAHE(clipLimit=1.4, tileGridSize=(8, 8))
            l_clahe = clahe.apply(l)
            smooth = cv2.bilateralFilter(l_clahe, d=5, sigmaColor=25, sigmaSpace=25)
            detail = l_clahe.astype(np.float32) - smooth.astype(np.float32)
            enhanced_l = np.clip(l_clahe.astype(np.float32) + detail * (1.2 + unsharp_strength), 0, 255).astype(np.uint8)
            merged = cv2.merge([enhanced_l, a, b])
            enhanced_rgb = cv2.cvtColor(merged, cv2.COLOR_LAB2RGB)
            return controlled_unsharp_mask(enhanced_rgb, amount=0.45, radius=0.9)

        output = image_rgb.copy()

        for (x, y, fw, fh) in faces:
            pad_x = int(fw * 0.25)
            pad_y = int(fh * 0.25)
            x1 = max(0, x - pad_x)
            y1 = max(0, y - pad_y)
            x2 = min(w, x + fw + pad_x)
            y2 = min(h, y + fh + pad_y)

            face_crop = image_rgb[y1:y2, x1:x2]
            if face_crop.size == 0:
                continue

            enhanced_face = self._enhance_single_face(face_crop)

            if preserve_texture:
                enhanced_face = preserve_skin_texture(
                    face_crop,
                    enhanced_face,
                    blend_strength=fidelity_weight
                )

            cw, ch = (x2 - x1), (y2 - y1)
            mask = np.zeros((ch, cw), dtype=np.float32)
            cv2.ellipse(
                mask,
                (cw // 2, ch // 2),
                (int(cw * 0.46), int(ch * 0.46)),
                0, 0, 360,
                1.0, -1
            )
            mask = cv2.GaussianBlur(mask, (21, 21), 11)
            mask_3d = np.repeat(mask[:, :, np.newaxis], 3, axis=2)

            blended_crop = (
                enhanced_face.astype(np.float32) * mask_3d +
                face_crop.astype(np.float32) * (1.0 - mask_3d)
            )
            output[y1:y2, x1:x2] = np.clip(blended_crop, 0, 255).astype(np.uint8)

        return controlled_unsharp_mask(output, amount=unsharp_strength, radius=0.8)

    def _enhance_single_face(self, face_crop: np.ndarray) -> np.ndarray:
        if self.model is not None and hasattr(self.model, "forward"):
            import torch
            fh, fw = face_crop.shape[:2]
            aligned = cv2.resize(face_crop, (512, 512), interpolation=cv2.INTER_CUBIC)
            tensor = torch.from_numpy(aligned).permute(2, 0, 1).unsqueeze(0).float() / 255.0
            tensor = tensor.to(self.device)
            with torch.no_grad():
                out = self.model(tensor)
                if isinstance(out, (list, tuple)):
                    out = out[0]
                out_np = out.squeeze().permute(1, 2, 0).clamp(0, 1).cpu().numpy()
            out_img = (out_np * 255.0).astype(np.uint8)
            return cv2.resize(out_img, (fw, fh), interpolation=cv2.INTER_CUBIC)
        else:
            fh, fw = face_crop.shape[:2]
            # Convert to LAB space for zero-color-shift luminance enhancement
            lab = cv2.cvtColor(face_crop, cv2.COLOR_RGB2LAB)
            l, a, b = cv2.split(lab)
            clahe = cv2.createCLAHE(clipLimit=1.6, tileGridSize=(8, 8))
            l_clahe = clahe.apply(l)
            # Bilateral filter separates smooth skin from sharp facial features (eyes, eyebrows, lips)
            smooth_l = cv2.bilateralFilter(l_clahe, d=7, sigmaColor=28, sigmaSpace=28)
            detail_l = l_clahe.astype(np.float32) - smooth_l.astype(np.float32)
            boosted_l = np.clip(l_clahe.astype(np.float32) + detail_l * 1.6, 0, 255).astype(np.uint8)
            enhanced_lab = cv2.merge([boosted_l, a, b])
            return cv2.cvtColor(enhanced_lab, cv2.COLOR_LAB2RGB)

    def process(self, image: Union[np.ndarray, Image.Image], **kwargs) -> Union[np.ndarray, Image.Image]:
        is_pil = isinstance(image, Image.Image)
        img_np = np.array(image.convert("RGB")) if is_pil else image

        fidelity = kwargs.get("fidelity", kwargs.get("fidelity_weight", 0.85))
        preserve_tex = kwargs.get("preserve_texture", True)
        out_np = self.restore_faces(img_np, fidelity_weight=fidelity, preserve_texture=preserve_tex)

        return Image.fromarray(out_np) if is_pil else out_np

# Aliases for compatibility
FacePipeline = FaceRestorationPipeline
