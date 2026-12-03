"use client";

import React, { useState } from "react";
import { Check, Copy, Terminal } from "lucide-react";
import styles from "./developer.module.css";

type LangTab = "curl" | "javascript" | "python";

interface EndpointDoc {
  path: string;
  title: string;
  summary: string;
  params: { name: string; type: string; required: boolean; desc: string }[];
  curl: string;
  javascript: string;
  python: string;
  note?: string;
}

const BASE_URL = "https://test-snapimg.vercel.app/api/v1";

const ENDPOINTS: EndpointDoc[] = [
  {
    path: "/compress",
    title: "Compress Image",
    summary: "Reduce image file size with mozjpeg, lossy PNG palette quantization, WebP, or AVIF.",
    params: [
      { name: "image", type: "File", required: true, desc: "Input image (PNG, JPG, JPEG, WebP, AVIF, GIF, TIFF, max 4 MB)." },
      { name: "quality", type: "number (1-100)", required: false, desc: "Compression quality (default: 80)." },
      { name: "format", type: "string", required: false, desc: "Output format: jpg, jpeg, png, webp, avif (defaults to input format)." },
      { name: "lossless", type: "boolean", required: false, desc: "Use lossless encoding for PNG/WebP/AVIF (default: false)." },
      { name: "response", type: "string", required: false, desc: "'binary' (default) returns raw image bytes; 'json' returns metadata + base64 dataUrl." },
    ],
    curl: `curl -X POST \\\n  ${BASE_URL}/compress \\\n  -H "Authorization: Bearer YOUR_API_KEY" \\\n  -F "image=@photo.jpg" \\\n  -F "quality=80" \\\n  -F "format=webp" \\\n  --output compressed.webp`,
    javascript: `const form = new FormData();\nform.append("image", fileInput.files[0]);\nform.append("quality", "80");\nform.append("format", "webp");\n\nconst res = await fetch("${BASE_URL}/compress", {\n  method: "POST",\n  headers: { Authorization: "Bearer YOUR_API_KEY" },\n  body: form,\n});\nconst blob = await res.blob();`,
    python: `import requests\n\nwith open("photo.jpg", "rb") as f:\n    res = requests.post(\n        "${BASE_URL}/compress",\n        headers={"Authorization": "Bearer YOUR_API_KEY"},\n        files={"image": f},\n        data={"quality": "80", "format": "webp"},\n    )\nwith open("compressed.webp", "wb") as out:\n    out.write(res.content)`,
  },
  {
    path: "/convert",
    title: "Convert Format",
    summary: "Convert images cleanly between JPG, PNG, WebP, and AVIF with optional background flatten.",
    params: [
      { name: "image", type: "File", required: true, desc: "Input image file (max 4 MB)." },
      { name: "format", type: "string", required: true, desc: "Target format: jpg, jpeg, png, webp, avif." },
      { name: "quality", type: "number (1-100)", required: false, desc: "Output quality (default: 90)." },
      { name: "background", type: "string", required: false, desc: "Hex background color when flattening alpha to JPG (default: #ffffff)." },
    ],
    curl: `curl -X POST \\\n  ${BASE_URL}/convert \\\n  -H "Authorization: Bearer YOUR_API_KEY" \\\n  -F "image=@logo.png" \\\n  -F "format=jpg" \\\n  -F "quality=90" \\\n  --output converted.jpg`,
    javascript: `const form = new FormData();\nform.append("image", fileInput.files[0]);\nform.append("format", "png");\n\nconst res = await fetch("${BASE_URL}/convert", {\n  method: "POST",\n  headers: { Authorization: "Bearer YOUR_API_KEY" },\n  body: form,\n});\nconst blob = await res.blob();`,
    python: `import requests\n\nwith open("logo.png", "rb") as f:\n    res = requests.post(\n        "${BASE_URL}/convert",\n        headers={"Authorization": "Bearer YOUR_API_KEY"},\n        files={"image": f},\n        data={"format": "webp", "quality": "90"},\n    )\nopen("converted.webp", "wb").write(res.content)`,
  },
  {
    path: "/resize",
    title: "Resize Image",
    summary: "Resize images to exact dimensions or bounding boxes using Lanczos3 resampling.",
    params: [
      { name: "image", type: "File", required: true, desc: "Input image file (max 4 MB)." },
      { name: "width", type: "number", required: false, desc: "Target width in pixels (1–8192). Required if height is omitted." },
      { name: "height", type: "number", required: false, desc: "Target height in pixels (1–8192). Required if width is omitted." },
      { name: "fit", type: "string", required: false, desc: "cover | contain | fill | inside (default) | outside." },
      { name: "withoutEnlargement", type: "boolean", required: false, desc: "Prevent upscaling smaller images (default: false)." },
      { name: "format", type: "string", required: false, desc: "Optional output format override." },
    ],
    curl: `curl -X POST \\\n  ${BASE_URL}/resize \\\n  -H "Authorization: Bearer YOUR_API_KEY" \\\n  -F "image=@photo.jpg" \\\n  -F "width=1200" \\\n  -F "height=630" \\\n  -F "fit=cover" \\\n  --output resized.jpg`,
    javascript: `const form = new FormData();\nform.append("image", fileInput.files[0]);\nform.append("width", "1200");\nform.append("fit", "inside");\n\nconst res = await fetch("${BASE_URL}/resize", {\n  method: "POST",\n  headers: { Authorization: "Bearer YOUR_API_KEY" },\n  body: form,\n});`,
    python: `import requests\n\nwith open("photo.jpg", "rb") as f:\n    res = requests.post(\n        "${BASE_URL}/resize",\n        headers={"Authorization": "Bearer YOUR_API_KEY"},\n        files={"image": f},\n        data={"width": "800", "height": "600", "fit": "cover"},\n    )`,
  },
  {
    path: "/crop",
    title: "Crop Image",
    summary: "Extract a precise rectangular region from an EXIF-normalized image.",
    params: [
      { name: "image", type: "File", required: true, desc: "Input image file (max 4 MB)." },
      { name: "left", type: "number", required: true, desc: "Left X offset in pixels (>= 0). Alias: x." },
      { name: "top", type: "number", required: true, desc: "Top Y offset in pixels (>= 0). Alias: y." },
      { name: "width", type: "number", required: true, desc: "Crop width in pixels (> 0)." },
      { name: "height", type: "number", required: true, desc: "Crop height in pixels (> 0)." },
      { name: "format", type: "string", required: false, desc: "Optional output format override." },
    ],
    curl: `curl -X POST \\\n  ${BASE_URL}/crop \\\n  -H "Authorization: Bearer YOUR_API_KEY" \\\n  -F "image=@photo.jpg" \\\n  -F "left=100" \\\n  -F "top=50" \\\n  -F "width=500" \\\n  -F "height=500" \\\n  --output cropped.jpg`,
    javascript: `const form = new FormData();\nform.append("image", fileInput.files[0]);\nform.append("left", "100");\nform.append("top", "50");\nform.append("width", "500");\nform.append("height", "500");\n\nconst res = await fetch("${BASE_URL}/crop", {\n  method: "POST",\n  headers: { Authorization: "Bearer YOUR_API_KEY" },\n  body: form,\n});`,
    python: `import requests\n\nwith open("photo.jpg", "rb") as f:\n    res = requests.post(\n        "${BASE_URL}/crop",\n        headers={"Authorization": "Bearer YOUR_API_KEY"},\n        files={"image": f},\n        data={"left": "100", "top": "50", "width": "500", "height": "500"},\n    )`,
  },
  {
    path: "/rotate",
    title: "Rotate & Flip",
    summary: "Rotate images by any angle (-360 to 360) and optionally flip vertically or horizontally.",
    params: [
      { name: "image", type: "File", required: true, desc: "Input image file (max 4 MB)." },
      { name: "angle", type: "number", required: false, desc: "Rotation angle in degrees (-360 to 360, default: 90)." },
      { name: "flip", type: "boolean", required: false, desc: "Flip vertically (default: false)." },
      { name: "flop", type: "boolean", required: false, desc: "Flip horizontally / mirror (default: false)." },
      { name: "background", type: "string", required: false, desc: "Fill color for non-90° angles (default: transparent or #ffffff for JPG)." },
    ],
    curl: `curl -X POST \\\n  ${BASE_URL}/rotate \\\n  -H "Authorization: Bearer YOUR_API_KEY" \\\n  -F "image=@photo.jpg" \\\n  -F "angle=90" \\\n  -F "flop=true" \\\n  --output rotated.jpg`,
    javascript: `const form = new FormData();\nform.append("image", fileInput.files[0]);\nform.append("angle", "90");\n\nconst res = await fetch("${BASE_URL}/rotate", {\n  method: "POST",\n  headers: { Authorization: "Bearer YOUR_API_KEY" },\n  body: form,\n});`,
    python: `import requests\n\nwith open("photo.jpg", "rb") as f:\n    res = requests.post(\n        "${BASE_URL}/rotate",\n        headers={"Authorization": "Bearer YOUR_API_KEY"},\n        files={"image": f},\n        data={"angle": "90"},\n    )`,
  },
  {
    path: "/enhance",
    title: "Enhance & Upscale",
    summary: "Upscale (1x/2x/4x), denoise, sharpen, and balance tone.",
    note: "Runs a serverless Sharp Lanczos3 + adaptive unsharp-mask + tone-normalization pipeline at ₹0. If SNAPIMG_AI_BACKEND_URL is configured, automatically routes to your self-hosted FastAPI GFPGAN/Real-ESRGAN backend.",
    params: [
      { name: "image", type: "File", required: true, desc: "Input image file (max 4 MB)." },
      { name: "mode", type: "string", required: false, desc: "full (default) | upscale | denoise | deblur | face | old_photo." },
      { name: "scale", type: "number", required: false, desc: "1, 2 (default), or 4 (output capped at 4096px)." },
      { name: "strength", type: "number (0.1-1.0)", required: false, desc: "Sharpening intensity (default: 0.75)." },
      { name: "format", type: "string", required: false, desc: "Output format (default: png)." },
    ],
    curl: `curl -X POST \\\n  ${BASE_URL}/enhance \\\n  -H "Authorization: Bearer YOUR_API_KEY" \\\n  -F "image=@blurry.jpg" \\\n  -F "mode=full" \\\n  -F "scale=2" \\\n  --output enhanced.png`,
    javascript: `const form = new FormData();\nform.append("image", fileInput.files[0]);\nform.append("mode", "full");\nform.append("scale", "2");\n\nconst res = await fetch("${BASE_URL}/enhance", {\n  method: "POST",\n  headers: { Authorization: "Bearer YOUR_API_KEY" },\n  body: form,\n});`,
    python: `import requests\n\nwith open("blurry.jpg", "rb") as f:\n    res = requests.post(\n        "${BASE_URL}/enhance",\n        headers={"Authorization": "Bearer YOUR_API_KEY"},\n        files={"image": f},\n        data={"mode": "full", "scale": "2"},\n    )`,
  },
  {
    path: "/remove-background",
    title: "Remove Background",
    summary: "Isolate foreground subjects and output transparent PNG/WebP or solid-background cutouts.",
    note: "Serverless mode runs border-sampled chroma + center-saliency segmentation with 3x3 edge feathering via Sharp. For neural BiRefNet/rembg hair-level cutouts, set SNAPIMG_AI_BACKEND_URL to a self-hosted FastAPI backend.",
    params: [
      { name: "image", type: "File", required: true, desc: "Input image file (max 4 MB)." },
      { name: "bg_color", type: "string", required: false, desc: "Optional hex background color (e.g. #ffffff). Omit for transparent alpha." },
      { name: "refine_edges", type: "boolean", required: false, desc: "Apply 3x3 alpha edge smoothing (default: true)." },
      { name: "format", type: "string", required: false, desc: "png (default) or webp (jpg allowed only if bg_color is set)." },
    ],
    curl: `curl -X POST \\\n  ${BASE_URL}/remove-background \\\n  -H "Authorization: Bearer YOUR_API_KEY" \\\n  -F "image=@portrait.jpg" \\\n  -F "format=png" \\\n  --output cutout.png`,
    javascript: `const form = new FormData();\nform.append("image", fileInput.files[0]);\nform.append("format", "png");\n\nconst res = await fetch("${BASE_URL}/remove-background", {\n  method: "POST",\n  headers: { Authorization: "Bearer YOUR_API_KEY" },\n  body: form,\n});`,
    python: `import requests\n\nwith open("portrait.jpg", "rb") as f:\n    res = requests.post(\n        "${BASE_URL}/remove-background",\n        headers={"Authorization": "Bearer YOUR_API_KEY"},\n        files={"image": f},\n        data={"format": "png"},\n    )`,
  },
];

export default function ApiDocsSection() {
  const [activeLang, setActiveLang] = useState<LangTab>("curl");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyCode = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className={styles.docsStack}>
      {/* Overview / Auth / Limits */}
      <div className={styles.card}>
        <h2 className={styles.sectionTitle}>API Reference & Integration</h2>
        <p className={styles.mutedText}>
          Integrate SnapIMG into any backend, script, or web application using standard HTTP{" "}
          <code>multipart/form-data</code> requests and Bearer token authentication.
        </p>

        <div className={styles.metaGrid}>
          <div className={styles.metaBox}>
            <span className={styles.metaLabel}>Base URL</span>
            <code className={styles.metaValue}>{BASE_URL}</code>
          </div>
          <div className={styles.metaBox}>
            <span className={styles.metaLabel}>Authentication</span>
            <code className={styles.metaValue}>Authorization: Bearer snap_live_...</code>
          </div>
          <div className={styles.metaBox}>
            <span className={styles.metaLabel}>Max File Size</span>
            <code className={styles.metaValue}>4 MB per request (Vercel Serverless)</code>
          </div>
          <div className={styles.metaBox}>
            <span className={styles.metaLabel}>Default Rate Limit</span>
            <code className={styles.metaValue}>60 req / minute (configurable in Settings)</code>
          </div>
        </div>
      </div>

      {/* Response & Error Codes */}
      <div className={styles.twoColGrid}>
        <div className={styles.card}>
          <h3 className={styles.subTitle}>Response Format</h3>
          <p className={styles.mutedText}>
            By default, all endpoints return the processed binary image stream with{" "}
            <code>Content-Type</code> set to the output MIME type and diagnostic headers:
          </p>
          <ul className={styles.headerList}>
            <li><code>X-SnapIMG-Width</code> / <code>X-SnapIMG-Height</code></li>
            <li><code>X-SnapIMG-Original-Bytes</code> / <code>X-SnapIMG-Output-Bytes</code></li>
            <li><code>X-SnapIMG-Format</code> / <code>X-SnapIMG-Engine</code></li>
            <li><code>X-RateLimit-Limit</code> / <code>X-RateLimit-Remaining</code> / <code>X-RateLimit-Reset</code></li>
          </ul>
          <p className={styles.mutedText} style={{ marginTop: 10 }}>
            Pass <code>?response=json</code> (or form field <code>response=json</code>) to receive a JSON payload containing metadata and a base64 <code>dataUrl</code>.
          </p>
        </div>

        <div className={styles.card}>
          <h3 className={styles.subTitle}>HTTP Status & Error Codes</h3>
          <table className={styles.compactTable}>
            <thead>
              <tr>
                <th>Status</th>
                <th>Code</th>
                <th>Meaning</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><code>200</code></td><td>OK</td><td>Image processed successfully</td></tr>
              <tr><td><code>400</code></td><td>INVALID_REQUEST</td><td>Missing file, invalid params, or bad format</td></tr>
              <tr><td><code>401</code></td><td>UNAUTHORIZED</td><td>Missing, invalid, or revoked API key</td></tr>
              <tr><td><code>413</code></td><td>FILE_TOO_LARGE</td><td>Upload exceeds 4 MB limit</td></tr>
              <tr><td><code>429</code></td><td>RATE_LIMIT_EXCEEDED</td><td>Per-minute rate limit exceeded</td></tr>
              <tr><td><code>500</code></td><td>PROCESSING_FAILED</td><td>Unexpected server processing failure</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Language Switcher */}
      <div className={styles.langBar}>
        <span className={styles.langLabel}>
          <Terminal size={15} /> Code Examples:
        </span>
        <div className={styles.langPills}>
          {(["curl", "javascript", "python"] as LangTab[]).map((lang) => (
            <button
              key={lang}
              type="button"
              className={`${styles.langPill} ${activeLang === lang ? styles.langPillActive : ""}`}
              onClick={() => setActiveLang(lang)}
            >
              {lang === "curl" ? "cURL" : lang === "javascript" ? "JavaScript (fetch)" : "Python (requests)"}
            </button>
          ))}
        </div>
      </div>

      {/* Endpoint Cards */}
      {ENDPOINTS.map((ep) => {
        const snippet = ep[activeLang];
        const copyKey = `${ep.path}-${activeLang}`;
        return (
          <div key={ep.path} className={styles.card}>
            <div className={styles.endpointHeader}>
              <div className={styles.endpointTitleRow}>
                <span className={styles.methodBadge}>POST</span>
                <code className={styles.endpointPath}>/api/v1{ep.path}</code>
                <span className={styles.endpointName}>{ep.title}</span>
              </div>
              <p className={styles.mutedText}>{ep.summary}</p>
              {ep.note && <div className={styles.infoNote}>{ep.note}</div>}
            </div>

            <div className={styles.endpointBody}>
              <div>
                <h4 className={styles.paramHeading}>Multipart Parameters</h4>
                <table className={styles.compactTable}>
                  <thead>
                    <tr>
                      <th>Parameter</th>
                      <th>Type</th>
                      <th>Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ep.params.map((p) => (
                      <tr key={p.name}>
                        <td>
                          <code>{p.name}</code>
                          {p.required && <span className={styles.reqBadge}>required</span>}
                        </td>
                        <td><code>{p.type}</code></td>
                        <td>{p.desc}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className={styles.codeCard}>
                <div className={styles.codeHeader}>
                  <span>{activeLang === "curl" ? "cURL" : activeLang === "javascript" ? "JavaScript" : "Python"}</span>
                  <button
                    type="button"
                    className={styles.copyBtn}
                    onClick={() => copyCode(copyKey, snippet)}
                  >
                    {copiedId === copyKey ? <Check size={14} /> : <Copy size={14} />}
                    {copiedId === copyKey ? "Copied" : "Copy"}
                  </button>
                </div>
                <pre className={styles.codePre}>
                  <code>{snippet}</code>
                </pre>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
