# SnapImg AI Model Licenses & Attributions

This document records the provenance, licensing, commercial use permissions, and attributions for all machine learning models, weights, and architectures integrated into the SnapImg AI Photo Enhancement & Background Removal Engine.

---

## 1. BiRefNet (Bilateral Reference Network)
- **Primary Task**: Ultra-clean background removal & alpha matting.
- **Upstream Repository**: [https://github.com/ZhengPeng7/BiRefNet](https://github.com/ZhengPeng7/BiRefNet)
- **Model Checkpoint**: `BiRefNet-general-epoch_244` / `birefnet.onnx`
- **License**: **Apache License 2.0**
- **Commercial Use**: **PERMITTED** (Free to use, modify, distribute, and sublicense commercially).
- **Attribution**:
  > Zheng, Peng, et al. "Bilateral Reference Network for High-Resolution Dichotomous Image Segmentation." CAAI Transactions on Intelligence Technology (2024).

---

## 2. Real-ESRGAN
- **Primary Task**: General-purpose 2×, 4×, and HD-to-4K image super-resolution.
- **Upstream Repository**: [https://github.com/xinntao/Real-ESRGAN](https://github.com/xinntao/Real-ESRGAN)
- **Model Checkpoints**: `RealESRGAN_x2plus.pth`, `RealESRGAN_x4plus.pth`
- **License**: **BSD 3-Clause License**
- **Commercial Use**: **PERMITTED** (Commercial use permitted with copyright notice and disclaimer).
- **Attribution**:
  > Wang, Xintao, et al. "Real-ESRGAN: Training Real-World Blind Image Super-Resolution with Pure Synthetic Data." ICCV Workshops (2021).

---

## 3. GFPGAN (Generative Facial Prior GAN)
- **Primary Task**: Facial restoration, blind face super-resolution, eye/teeth/skin fidelity reconstruction.
- **Upstream Repository**: [https://github.com/TencentARC/GFPGAN](https://github.com/TencentARC/GFPGAN)
- **Model Checkpoint**: `GFPGANv1.4.pth` / Clean Face Prior
- **License**: **Apache License 2.0**
- **Commercial Use**: **PERMITTED** (Apache 2.0 license grants full commercial exploitation rights).
- **Attribution**:
  > Wang, Xintao, et al. "Towards Real-World Blind Face Restoration with Generative Facial Prior." CVPR (2021).

---

## 4. SwinIR & NAFNet Restoration
- **Primary Task**: Image denoising, deblurring, compression artifact removal, vintage photo scratch reduction.
- **Upstream Repository**: [https://github.com/JingyunLiang/SwinIR](https://github.com/JingyunLiang/SwinIR)
- **Model Checkpoints**: `swinir_denoise.onnx`, `swinir_classical_sr.pth`
- **License**: **Apache License 2.0**
- **Commercial Use**: **PERMITTED** (Commercially viable under Apache 2.0).
- **Attribution**:
  > Liang, Jingyun, et al. "SwinIR: Image Restoration Using Swin Transformer." ICCV Workshops (2021).

---

## 5. Architectural Safeguards
- **Zero Proprietary/Non-Commercial Model Checkpoints**: No CC-BY-NC (Non-Commercial) or proprietary closed weights are bundled or loaded.
- **Graceful Fallbacks**: Every pipeline includes production-grade computer vision fallbacks (bilateral filtering, edge-directed unsharp masking, CLAHE, morphological segmentation) to ensure uninterrupted service across environments.
- **Privacy & Self-Hosting**: 100% of the image processing executes locally on the self-hosted FastAPI instance. No external API calls are made to third-party endpoints.
