import os
import logging
from typing import Tuple, Dict, Any

logger = logging.getLogger("snapimg.device")

try:
    import torch
    TORCH_AVAILABLE = True
except ImportError:
    TORCH_AVAILABLE = False
    torch = None

def get_optimal_device() -> Tuple[str, str]:
    """
    Returns (device_name, dtype_str)
    Prioritizes:
    1. CUDA GPU (with fp16 support)
    2. Apple Silicon MPS (Metal Performance Shaders on macOS)
    3. CPU fallback
    """
    if not TORCH_AVAILABLE:
        return "cpu", "float32"

    if torch.cuda.is_available():
        device = "cuda"
        dtype = "float16" if torch.cuda.is_bf16_supported() or torch.cuda.get_device_capability()[0] >= 7 else "float32"
        device_name = torch.cuda.get_device_name(0)
        logger.info(f"Using CUDA Device: {device_name} with precision {dtype}")
        return device, dtype

    if hasattr(torch.backends, "mps") and torch.backends.mps.is_available():
        logger.info("Using Apple Silicon MPS (Metal Performance Shaders) Device")
        return "mps", "float32"

    logger.info("Using CPU Fallback Device")
    return "cpu", "float32"

def get_torch_device():
    if not TORCH_AVAILABLE:
        return "cpu"
    dev, _ = get_optimal_device()
    return torch.device(dev)

def get_device_info() -> Dict[str, Any]:
    dev, dtype = get_optimal_device()
    has_cuda = TORCH_AVAILABLE and torch.cuda.is_available()
    has_mps = TORCH_AVAILABLE and hasattr(torch.backends, "mps") and torch.backends.mps.is_available()
    return {
        "primary": dev,
        "precision": dtype,
        "cuda": has_cuda,
        "mps": has_mps,
        "cpu_count": os.cpu_count() or 4
    }
