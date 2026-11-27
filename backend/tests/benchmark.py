import time
import os
import sys
import numpy as np
from PIL import Image

# Ensure path is included
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.pipelines.birefnet_pipeline import BiRefNetPipeline
from app.pipelines.upscale_pipeline import UpscalePipeline
from app.pipelines.enhancer_pipeline import AIEnhancerPipeline
from app.core.device import get_device_info

def run_benchmarks():
    print("=" * 65)
    print("SnapImg AI Performance & Latency Benchmarks")
    print("=" * 65)

    device_info = get_device_info()
    print(f"Device: {device_info['primary']} (Precision: {device_info['precision']})")
    print(f"CUDA: {device_info['cuda']}, MPS: {device_info['mps']}, Threads: {device_info['cpu_count']}\n")

    weights_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "weights")

    birefnet = BiRefNetPipeline(weights_dir)
    upscaler = UpscalePipeline(weights_dir)
    enhancer = AIEnhancerPipeline(weights_dir)

    resolutions = [
        ("SD (512x512)", 512, 512),
        ("HD (1280x720)", 1280, 720),
        ("FHD (1920x1080)", 1920, 1080)
    ]

    for label, w, h in resolutions:
        print(f"\n--- Benchmark: {label} ---")
        img_arr = np.random.randint(0, 255, (h, w, 3), dtype=np.uint8)
        img = Image.fromarray(img_arr)

        # 1. Background removal benchmark
        t0 = time.perf_counter()
        _ = birefnet.process(img)
        t_bg = (time.perf_counter() - t0) * 1000
        print(f"  BiRefNet Background Removal: {t_bg:.1f} ms")

        # 2. 2x Upscaling benchmark
        t0 = time.perf_counter()
        _ = upscaler.process(img, scale=2)
        t_up2 = (time.perf_counter() - t0) * 1000
        print(f"  Real-ESRGAN 2x Upscaling:     {t_up2:.1f} ms")

        # 3. Full Remini-grade Enhancement benchmark
        t0 = time.perf_counter()
        _ = enhancer.process(img, mode="full", scale=2)
        t_enh = (time.perf_counter() - t0) * 1000
        print(f"  Full Remini-style Enhancer:  {t_enh:.1f} ms")

    print("\n" + "=" * 65)
    print("Benchmark complete.")
    print("=" * 65)

if __name__ == "__main__":
    run_benchmarks()
