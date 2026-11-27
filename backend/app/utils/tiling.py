import numpy as np
from typing import Callable
import cv2

def process_tiled(
    img: np.ndarray,
    process_fn: Callable[[np.ndarray], np.ndarray],
    tile_size: int = 512,
    tile_overlap: int = 32,
    scale_factor: int = 1
) -> np.ndarray:
    """
    Splits a large image into overlapping grid tiles with linear feathering,
    runs process_fn on each tile, and seamlessly stitches the result back together.
    Avoids seams, boundary grid artifacts, and GPU Out-Of-Memory (OOM) on large images (e.g. 4K, 8K).
    """
    h, w, c = img.shape
    out_h = h * scale_factor
    out_w = w * scale_factor
    out_tile_size = tile_size * scale_factor
    out_tile_overlap = tile_overlap * scale_factor

    output = np.zeros((out_h, out_w, c), dtype=np.float32)
    weight_map = np.zeros((out_h, out_w, c), dtype=np.float32)

    stride = tile_size - tile_overlap
    x_steps = max(1, int(np.ceil((w - tile_overlap) / stride)))
    y_steps = max(1, int(np.ceil((h - tile_overlap) / stride)))

    # Compute a 2D cosine/linear blending weight matrix for a tile
    def make_weight_tile(th: int, tw: int) -> np.ndarray:
        wx = np.ones(tw, dtype=np.float32)
        wy = np.ones(th, dtype=np.float32)
        
        feather = min(out_tile_overlap, min(tw, th) // 2)
        if feather > 0:
            ramp = np.linspace(0.01, 1.0, feather, dtype=np.float32)
            wx[:feather] = ramp
            wx[-feather:] = ramp[::-1]
            wy[:feather] = ramp
            wy[-feather:] = ramp[::-1]
            
        w2d = np.outer(wy, wx)
        return np.repeat(w2d[:, :, np.newaxis], c, axis=2)

    for yi in range(y_steps):
        y1 = yi * stride
        y2 = min(h, y1 + tile_size)
        y1 = max(0, y2 - tile_size)

        for xi in range(x_steps):
            x1 = xi * stride
            x2 = min(w, x1 + tile_size)
            x1 = max(0, x2 - tile_size)

            tile_in = img[y1:y2, x1:x2, :]
            tile_out = process_fn(tile_in)

            out_y1 = y1 * scale_factor
            out_y2 = y2 * scale_factor
            out_x1 = x1 * scale_factor
            out_x2 = x2 * scale_factor

            actual_th = out_y2 - out_y1
            actual_tw = out_x2 - out_x1
            w_tile = make_weight_tile(actual_th, actual_tw)

            output[out_y1:out_y2, out_x1:out_x2, :] += tile_out.astype(np.float32) * w_tile
            weight_map[out_y1:out_y2, out_x1:out_x2, :] += w_tile

    # Normalize by weights
    weight_map = np.maximum(weight_map, 1e-5)
    normalized = output / weight_map
    return np.clip(normalized, 0, 255).astype(np.uint8)
