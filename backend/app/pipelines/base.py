import logging
from abc import ABC, abstractmethod
from typing import Optional, Any
import numpy as np
from ..core.device import get_optimal_device, get_torch_device
from ..core.memory import clear_device_cache

logger = logging.getLogger("snapimg.pipeline")

class BasePipeline(ABC):
    def __init__(self, name: str):
        self.name = name
        self.device, self.dtype = get_optimal_device()
        self.model: Optional[Any] = None
        self.is_loaded = False

    @abstractmethod
    def load_model(self) -> bool:
        """Loads weights into memory/device."""
        pass

    @abstractmethod
    def process(self, image_rgb: np.ndarray, **kwargs) -> np.ndarray:
        """Processes an RGB image and returns the result."""
        pass

    def unload(self):
        """Releases model from VRAM/RAM."""
        self.model = None
        self.is_loaded = False
        clear_device_cache()
        logger.info(f"Unloaded model {self.name} and cleared cache.")
