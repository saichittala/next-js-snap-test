import os
from pathlib import Path
from pydantic_settings import BaseSettings

BASE_DIR = Path(__file__).resolve().parent.parent
MODELS_DIR = BASE_DIR / "weights"
UPLOADS_DIR = BASE_DIR / "temp" / "uploads"
OUTPUTS_DIR = BASE_DIR / "temp" / "outputs"

class Settings(BaseSettings):
    APP_NAME: str = "SnapImg AI Enhancement & Upscaling Engine"
    VERSION: str = "1.0.0"
    DEBUG: bool = False
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    
    # Storage
    MODELS_DIR: Path = MODELS_DIR
    WEIGHTS_DIR: Path = MODELS_DIR
    UPLOADS_DIR: Path = UPLOADS_DIR
    OUTPUTS_DIR: Path = OUTPUTS_DIR
    
    # Processing settings
    MAX_IMAGE_DIMENSION: int = 8192
    MAX_FILE_SIZE_MB: int = 35
    MAX_UPLOAD_SIZE_MB: int = 35
    DEFAULT_TILE_SIZE: int = 512
    DEFAULT_TILE_OVERLAP: int = 32
    MAX_GPU_MEMORY_USAGE: float = 0.85  # Max VRAM fraction
    
    # Model checkpoints configuration
    BIREFNET_MODEL_NAME: str = "ZhengPeng7/BiRefNet-general"
    BIREFNET_ONNX_PATH: Path = MODELS_DIR / "birefnet" / "birefnet_general.onnx"
    BIREFNET_TORCH_PATH: Path = MODELS_DIR / "birefnet" / "BiRefNet-general-epoch_244.pth"
    
    REAL_ESRGAN_2X_PATH: Path = MODELS_DIR / "upscalers" / "RealESRGAN_x2plus.pth"
    REAL_ESRGAN_4X_PATH: Path = MODELS_DIR / "upscalers" / "RealESRGAN_x4plus.pth"
    REAL_ESRGAN_ANIME_PATH: Path = MODELS_DIR / "upscalers" / "RealESRGAN_x4plus_anime_6B.pth"
    
    GFPGAN_PATH: Path = MODELS_DIR / "faces" / "GFPGANv1.4.pth"
    SWINIR_DENOISE_PATH: Path = MODELS_DIR / "restoration" / "005_colorDN_DFWB_s128w8_SwinIR-M_noise25.pth"
    SWINIR_DEBLUR_PATH: Path = MODELS_DIR / "restoration" / "004_realSR_BSRGAN_DFOWBL_s64w8_SwinIR-M_x4_GAN.pth"
    
    # CORS
    CORS_ORIGINS: list = [
        "http://localhost:3000",
        "http://localhost:3001",
        "http://localhost:3002",
        "http://localhost:3003",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:3001",
        "http://127.0.0.1:3002",
        "http://127.0.0.1:3003",
        "https://snapimg.site",
    ]

    class Config:
        env_prefix = "SNAPIMG_"

settings = Settings()

# Ensure directories exist
for directory in [settings.MODELS_DIR, settings.UPLOADS_DIR, settings.OUTPUTS_DIR]:
    directory.mkdir(parents=True, exist_ok=True)
