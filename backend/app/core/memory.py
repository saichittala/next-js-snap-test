import gc
import logging
from typing import Optional

logger = logging.getLogger("snapimg.memory")

try:
    import torch
    TORCH_AVAILABLE = True
except ImportError:
    TORCH_AVAILABLE = False
    torch = None

def clear_device_cache():
    """Flushes cached tensors and triggers system garbage collection."""
    gc.collect()
    if not TORCH_AVAILABLE:
        return

    if torch.cuda.is_available():
        torch.cuda.empty_cache()
        torch.cuda.ipc_collect()
    elif hasattr(torch, "mps") and hasattr(torch.mps, "empty_cache"):
        try:
            torch.mps.empty_cache()
        except Exception:
            pass

def calculate_tile_size(width: int, height: int, channels: int = 3, device: str = "cpu") -> int:
    """
    Computes optimal tile size based on image size and available device memory
    to prevent Out-Of-Memory (OOM) errors on large images (e.g. 4K, 8K).
    """
    total_pixels = width * height
    
    # Under 2 megapixels: process as single tile if memory allows
    if total_pixels <= 2048 * 2048:
        if device == "cuda":
            return 1024
        elif device == "mps":
            return 768
        return 512

    # High-resolution (4K+) images: use standard memory-safe tiles
    if device == "cuda":
        return 512
    return 384
