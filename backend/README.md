# SnapImg AI Engine Backend

A production-grade, self-hosted, open-source AI image enhancement and background removal engine inspired by the quality and workflow of Remini.

## Features

- **BiRefNet Background Removal**: High-resolution bilateral reference edge matting with transparent PNG export and solid color compositing.
- **Real-ESRGAN Super-Resolution**: 2×, 4×, and HD-to-4K image upscaling with tiled inference for large images.
- **GFPGAN Facial Restoration**: High-fidelity facial detail reconstruction with natural skin texture preservation (avoids artificial waxy skin).
- **SwinIR / NAFNet Image Restoration**: Denoising, motion/focus deblurring, and vintage photo restoration.
- **Hardware Acceleration**: Automatic GPU detection supporting NVIDIA CUDA, Apple Silicon MPS (Metal Performance Shaders), and multi-threaded CPU fallback.
- **Async Job Queue**: Background processing with real-time progress reporting and polling.
- **Strict Commercial Licensing**: 100% commercially permitted open-source weights (see [MODEL_LICENSES.md](./MODEL_LICENSES.md)).

---

## Getting Started

### 1. Requirements
- Python 3.9+
- PyTorch & Torchvision
- ONNX Runtime
- OpenCV & Pillow
- FastAPI & Uvicorn

### 2. Setup Virtual Environment

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### 3. Download Models (Optional)

The engine includes robust built-in computer vision algorithms that operate immediately. To download deep learning neural network weights:

```bash
python scripts/download_models.py
```

### 4. Run the Server

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

Interactive Swagger documentation is available at `http://localhost:8000/docs`.

---

## API Endpoints

### 1. Remove Background (`POST /api/v1/remove-bg`)
- `file`: Multipart image upload (JPG, PNG, WebP)
- `bg_color`: `"transparent"` or hex code (e.g. `"#ffffff"`)
- `refine_edges`: `true` / `false`
- `async_mode`: `true` / `false`

### 2. AI Image Enhancement (`POST /api/v1/enhance`)
- `file`: Multipart image upload
- `mode`: `"full"` | `"face"` | `"upscale"` | `"old_photo"` | `"denoise"` | `"deblur"`
- `scale`: `1` | `2` | `4`
- `strength`: `0.0` to `1.0`
- `face_fidelity`: `0.0` to `1.0`
- `async_mode`: `true` / `false`

### 3. Check Job Status (`GET /api/v1/jobs/{job_id}`)
Returns progress percentage, status (`queued`, `processing`, `completed`), and download URL.

### 4. Download Result (`GET /api/v1/outputs/{filename}`)
Serves processed transparent PNG or enhanced image.

---

## Quality & Benchmarking

```bash
# Run automated image quality tests
python -m unittest tests/test_quality.py

# Run performance benchmarks
python tests/benchmark.py
```
