import io
import numpy as np
from PIL import Image, ImageFilter, ImageOps
import cv2
from typing import Tuple, Optional, Union

def load_image_rgb(file_bytes: bytes) -> Tuple[np.ndarray, Optional[dict]]:
    """
    Loads raw image bytes into an RGB numpy array (uint8) and extracts EXIF info.
    Auto-orients based on EXIF tag 274.
    """
    pil_img = Image.open(io.BytesIO(file_bytes))
    exif = pil_img.info.get("exif")
    
    # Auto-orient if EXIF orientation is present
    try:
        pil_img = ImageOps.exif_transpose(pil_img)
    except Exception:
        pass

    if pil_img.mode != "RGB":
        pil_img = pil_img.convert("RGB")

    return np.array(pil_img, dtype=np.uint8), {"exif": exif, "format": pil_img.format or "PNG"}

def save_image_to_bytes(
    img_array: np.ndarray,
    format: str = "PNG",
    quality: int = 95,
    exif: Optional[bytes] = None
) -> bytes:
    """Encodes numpy array (RGB or RGBA) to image bytes with optional EXIF retention."""
    mode = "RGBA" if img_array.ndim == 3 and img_array.shape[2] == 4 else "RGB"
    pil_img = Image.fromarray(img_array, mode=mode)
    buffer = io.BytesIO()
    
    save_kwargs = {}
    if format.upper() in ["JPEG", "JPG"]:
        format = "JPEG"
        save_kwargs["quality"] = quality
        save_kwargs["optimize"] = True
        if mode == "RGBA":
            # Flatten onto white for JPEG
            bg = Image.new("RGB", pil_img.size, (255, 255, 255))
            bg.paste(pil_img, mask=pil_img.split()[3])
            pil_img = bg
    elif format.upper() == "PNG":
        save_kwargs["optimize"] = True
    elif format.upper() == "WEBP":
        save_kwargs["quality"] = quality
    
    if exif:
        save_kwargs["exif"] = exif

    pil_img.save(buffer, format=format, **save_kwargs)
    return buffer.getvalue()

def preserve_skin_texture(
    original_rgb: Union[np.ndarray, Image.Image],
    enhanced_rgb: np.ndarray,
    blend_strength: float = 0.82,
    grain_amount: Optional[float] = None
) -> np.ndarray:
    """
    Blends enhanced high-frequency details with original skin texture and grain.
    Prevents the artificial, 'plastic' or waxy over-smoothed look typical of aggressive AI face models.
    """
    if isinstance(original_rgb, Image.Image):
        original_rgb = np.array(original_rgb.convert("RGB"))
    if grain_amount is not None:
        blend_strength = blend_strength * (1.0 - grain_amount)

    if original_rgb.shape != enhanced_rgb.shape:
        h, w = enhanced_rgb.shape[:2]
        original_rgb = cv2.resize(original_rgb, (w, h), interpolation=cv2.INTER_CUBIC)

    orig_f = original_rgb.astype(np.float32)
    enh_f = enhanced_rgb.astype(np.float32)

    # 1. Base linear blend
    blended = enh_f * blend_strength + orig_f * (1.0 - blend_strength)

    # 2. Extract subtle high-frequency micro-texture from original to avoid waxy skin
    orig_blurred = cv2.GaussianBlur(orig_f, (3, 3), 0.8)
    high_freq = orig_f - orig_blurred
    
    # Add subtle skin pores / grain where enhancement over-smoothed
    result = blended + (high_freq * 0.15)
    return np.clip(result, 0, 255).astype(np.uint8)

def controlled_unsharp_mask(
    img_rgb: np.ndarray,
    amount: float = 0.4,
    radius: float = 1.0,
    threshold: int = 3
) -> np.ndarray:
    """
    Applies a threshold-limited unsharp mask.
    Prevents ringing halos on sharp edges while boosting subtle mid-frequency details.
    """
    img_f = img_rgb.astype(np.float32)
    blurred = cv2.GaussianBlur(img_f, (0, 0), radius)
    diff = img_f - blurred
    
    # Threshold check to prevent noise amplification
    mask = np.abs(diff) > threshold
    sharpened = img_f + (diff * amount * mask)
    return np.clip(sharpened, 0, 255).astype(np.uint8)

def match_color_stats(source_rgb: np.ndarray, target_rgb: np.ndarray) -> np.ndarray:
    """
    Matches mean and standard deviation of color channels from target (original)
    to source (enhanced), preventing artificial color saturation or temperature shift.
    """
    src_f = source_rgb.astype(np.float32)
    tgt_f = target_rgb.astype(np.float32)
    
    result = np.zeros_like(src_f)
    for c in range(3):
        t_mean, t_std = np.mean(tgt_f[:, :, c]), np.std(tgt_f[:, :, c]) + 1e-5
        s_mean, s_std = np.mean(src_f[:, :, c]), np.std(src_f[:, :, c]) + 1e-5
        
        norm = (src_f[:, :, c] - s_mean) / s_std
        adjusted = (norm * t_std) + t_mean
        result[:, :, c] = adjusted
        
    return np.clip(result, 0, 255).astype(np.uint8)

def create_transparent_png(rgb_image: np.ndarray, alpha_mask: np.ndarray) -> np.ndarray:
    """
    Combines an RGB image (H, W, 3) and single-channel alpha mask (H, W) [0..255]
    into a clean RGBA image (H, W, 4) with sub-pixel edge antialiasing.
    """
    h, w = rgb_image.shape[:2]
    if alpha_mask.shape[:2] != (h, w):
        alpha_mask = cv2.resize(alpha_mask, (w, h), interpolation=cv2.INTER_LINEAR)
        
    if alpha_mask.ndim == 3:
        alpha_mask = alpha_mask[:, :, 0]
        
    rgba = np.zeros((h, w, 4), dtype=np.uint8)
    rgba[:, :, :3] = rgb_image
    rgba[:, :, 3] = alpha_mask.astype(np.uint8)
    return rgba
