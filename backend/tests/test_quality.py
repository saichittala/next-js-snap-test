import os
import unittest
import numpy as np
from PIL import Image

from app.pipelines.birefnet_pipeline import BiRefNetPipeline
from app.pipelines.upscale_pipeline import UpscalePipeline
from app.pipelines.face_pipeline import FacePipeline
from app.pipelines.restore_pipeline import RestorePipeline
from app.pipelines.enhancer_pipeline import AIEnhancerPipeline
from app.utils.image_ops import preserve_skin_texture, match_color_stats
from app.utils.tiling import process_tiled

class TestSnapImgAIQuality(unittest.TestCase):
    """
    Automated image quality, aspect ratio, transparency, and fidelity tests.
    """

    @classmethod
    def setUpClass(cls):
        cls.weights_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "weights")
        # Create synthetic test portrait image (300x400)
        cls.test_w, cls.test_h = 300, 400
        arr = np.zeros((cls.test_h, cls.test_w, 3), dtype=np.uint8)
        # Background: dark blue
        arr[:, :] = [20, 30, 60]
        # Foreground: circular portrait with skin tone
        y, x = np.ogrid[:cls.test_h, :cls.test_w]
        mask = ((x - 150)**2 / (80**2) + (y - 200)**2 / (110**2)) <= 1.0
        arr[mask] = [215, 170, 140] # Skin tone
        cls.test_img = Image.fromarray(arr)

    def test_birefnet_transparency_and_alpha(self):
        """Verify BiRefNet outputs 4-channel RGBA with valid transparency mask."""
        pipeline = BiRefNetPipeline(self.weights_dir)
        rgba = pipeline.process(self.test_img)

        self.assertEqual(rgba.mode, "RGBA", "Background removal output must be RGBA.")
        self.assertEqual(rgba.size, self.test_img.size, "Dimensions must be preserved.")

        alpha = np.array(rgba.split()[-1])
        self.assertTrue(np.any(alpha > 0), "Alpha mask must have non-empty foreground.")
        self.assertTrue(np.any(alpha < 255), "Alpha mask must remove background pixels.")

    def test_upscale_exact_resolution_and_aspect_ratio(self):
        """Verify 2x and 4x upscaling preserves strict aspect ratio and exact multipliers."""
        pipeline = UpscalePipeline(self.weights_dir)

        # 2x test
        out_2x = pipeline.process(self.test_img, scale=2)
        self.assertEqual(out_2x.width, self.test_w * 2)
        self.assertEqual(out_2x.height, self.test_h * 2)

        # 4x test
        out_4x = pipeline.process(self.test_img, scale=4)
        self.assertEqual(out_4x.width, self.test_w * 4)
        self.assertEqual(out_4x.height, self.test_h * 4)

        # Aspect ratio preservation
        orig_ratio = self.test_w / self.test_h
        new_ratio_2x = out_2x.width / out_2x.height
        new_ratio_4x = out_4x.width / out_4x.height
        self.assertAlmostEqual(orig_ratio, new_ratio_2x, places=4)
        self.assertAlmostEqual(orig_ratio, new_ratio_4x, places=4)

    def test_face_and_skin_texture_preservation(self):
        """Verify skin micro-texture blend prevents artificial plastic/waxy appearance."""
        orig_np = np.array(self.test_img)
        waxy_upscaled = np.full((self.test_h * 2, self.test_w * 2, 3), 180, dtype=np.uint8)

        textured = preserve_skin_texture(self.test_img, waxy_upscaled, grain_amount=0.04)

        # Check that textured output has higher variance than flat/waxy array
        orig_var = np.var(waxy_upscaled)
        textured_var = np.var(textured)
        self.assertGreater(textured_var, orig_var, "Natural skin texture must introduce realistic micro-grain variance.")

    def test_color_fidelity_matching(self):
        """Verify color statistics matching avoids unnatural color casts."""
        src = np.full((100, 100, 3), [200, 100, 50], dtype=np.uint8)
        target = np.full((100, 100, 3), [50, 120, 220], dtype=np.uint8)

        matched = match_color_stats(src, target)
        mean_diff = np.abs(np.mean(matched, axis=(0, 1)) - np.mean(target, axis=(0, 1)))
        self.assertTrue(np.all(mean_diff < 5.0), "Matched image color mean should closely match target.")

    def test_full_enhancer_pipeline(self):
        """Verify Remini-style multi-stage studio pipeline end-to-end."""
        pipeline = AIEnhancerPipeline(self.weights_dir)
        progress_steps = []

        def track(pct, msg):
            progress_steps.append((pct, msg))

        enhanced = pipeline.process(
            self.test_img,
            mode="full",
            scale=2,
            strength=0.9,
            face_fidelity=0.8,
            progress_cb=track
        )

        self.assertEqual(enhanced.width, self.test_w * 2)
        self.assertEqual(enhanced.height, self.test_h * 2)
        self.assertTrue(len(progress_steps) >= 3, "Pipeline must emit progress events.")
        self.assertEqual(progress_steps[-1][0], 100, "Final progress event must be 100%.")

if __name__ == "__main__":
    unittest.main()
