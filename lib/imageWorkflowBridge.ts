/**
 * Image Workflow Bridge
 * Enables seamless, zero-reupload transitions between conversion, compression,
 * resizing, background removal, and enhancement tools across SnapImg.
 */

export type WorkflowToolKey =
  | "compress"
  | "jpg"
  | "png"
  | "webp"
  | "resize"
  | "crop"
  | "removebg"
  | "enhance"
  | "base64"
  | "favicon"
  | "svgtopng"
  | "cssfilter"
  | "pdf";

export interface WorkflowActionConfig {
  key: WorkflowToolKey;
  label: string;
  shortLabel: string;
  badge?: string;
  badgeTone?: "success" | "info" | "warning" | "neutral";
  description: string;
  iconName: string;
  route: string;
  studioTab?: string;
}

export const WORKFLOW_TOOLS_CONFIG: Record<WorkflowToolKey, WorkflowActionConfig> = {
  compress: {
    key: "compress",
    label: "Compress Image",
    shortLabel: "Compress",
    badge: "Save up to 80%",
    badgeTone: "success",
    description: "Shrink file size instantly while keeping pristine visual quality.",
    iconName: "FileArchive",
    route: "/compressimages",
    studioTab: "compress",
  },
  webp: {
    key: "webp",
    label: "Convert to WebP",
    shortLabel: "WebP",
    badge: "Next-Gen Format",
    badgeTone: "info",
    description: "Export to modern Google WebP for ultra-fast website loading.",
    iconName: "Zap",
    route: "/convertwebp",
    studioTab: "webp",
  },
  png: {
    key: "png",
    label: "Convert to PNG",
    shortLabel: "PNG",
    badge: "Lossless 24-bit",
    badgeTone: "neutral",
    description: "Convert to full-color lossless PNG with transparency channel.",
    iconName: "Image",
    route: "/convertpng",
    studioTab: "png",
  },
  jpg: {
    key: "jpg",
    label: "Convert to JPG",
    shortLabel: "JPG",
    badge: "Universal",
    badgeTone: "neutral",
    description: "Convert to standard high-compatibility JPEG image format.",
    iconName: "Camera",
    route: "/convertjpg",
    studioTab: "jpg",
  },
  resize: {
    key: "resize",
    label: "Resize Dimensions",
    shortLabel: "Resize",
    badge: "Pixel / Scale",
    badgeTone: "info",
    description: "Scale resolution, fit social media aspect ratios, or shrink pixels.",
    iconName: "Crop",
    route: "/image-tools/image-resizer",
  },
  crop: {
    key: "crop",
    label: "Crop & Rotate",
    shortLabel: "Crop",
    badge: "1:1 / 16:9",
    badgeTone: "info",
    description: "Crop aspect ratios, rotate 90°, or flip horizontally and vertically.",
    iconName: "Crop",
    route: "/image-tools/image-cropper",
  },
  removebg: {
    key: "removebg",
    label: "Remove Background",
    shortLabel: "Remove BG",
    badge: "AI Cutout",
    badgeTone: "success",
    description: "Isolate subject with precision transparent cutout mask.",
    iconName: "Eraser",
    route: "/removebg",
    studioTab: "removebg",
  },
  enhance: {
    key: "enhance",
    label: "AI Photo Enhancer",
    shortLabel: "Enhance",
    badge: "4K Clarity",
    badgeTone: "info",
    description: "Upscale resolution up to 4K and restore crisp facial textures.",
    iconName: "Sparkles",
    route: "/enhance",
    studioTab: "enhance",
  },
  base64: {
    key: "base64",
    label: "Image to Base64",
    shortLabel: "Base64",
    badge: "Dev Data URI",
    badgeTone: "neutral",
    description: "Generate instant inline Data URI string for HTML and CSS.",
    iconName: "Code",
    route: "/image-tools/image-to-base64",
  },
  favicon: {
    key: "favicon",
    label: "Favicon Generator",
    shortLabel: "Favicon",
    badge: "ICO + PWA",
    badgeTone: "neutral",
    description: "Generate multi-size favicon.ico and Apple/PWA icon packs.",
    iconName: "Globe",
    route: "/image-tools/favicon-generator",
  },
  svgtopng: {
    key: "svgtopng",
    label: "SVG to PNG",
    shortLabel: "SVG → PNG",
    badge: "Up to 8×",
    badgeTone: "info",
    description: "Rasterize SVG vector graphics into crisp high-DPI PNG images.",
    iconName: "Layers",
    route: "/image-tools/svg-to-png",
  },
  cssfilter: {
    key: "cssfilter",
    label: "CSS Filter Studio",
    shortLabel: "CSS Filters",
    badge: "Live CSS",
    badgeTone: "info",
    description: "Tune brightness, contrast, blur, and color filters with CSS code export.",
    iconName: "SlidersHorizontal",
    route: "/image-tools/css-filter-generator",
  },
  pdf: {
    key: "pdf",
    label: "Img to PDF",
    shortLabel: "PDF",
    badge: "Document",
    badgeTone: "neutral",
    description: "Assemble multiple photos into a crisp standard PDF document.",
    iconName: "FileText",
    route: "/convertpdf",
    studioTab: "pdf",
  },
};

const DB_NAME = "snapimg_workflow_store";
const DB_VERSION = 1;
const STORE_NAME = "pending_workflow";
const SESSION_FLAG = "snapimg_workflow_active";

interface StoredWorkflowRecord {
  id: string;
  sourceTool: string;
  sourceToolLabel: string;
  targetTool: WorkflowToolKey;
  items: Array<{
    name: string;
    type: string;
    size: number;
    blob: Blob;
    lastModified?: number;
  }>;
  createdAt: number;
}

// Fallback in-memory holder for same-page or environments without IndexedDB
declare global {
  interface Window {
    __SNAPIMG_WORKFLOW_CACHE__?: {
      sourceTool: string;
      sourceToolLabel: string;
      targetTool: WorkflowToolKey;
      files: File[];
      createdAt: number;
    } | null;
  }
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.indexedDB) {
      reject(new Error("IndexedDB unavailable"));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Failed to open IndexedDB"));
  });
}

/**
 * Format bytes nicely into KB or MB with 1-2 decimal places.
 */
export function formatFileSize(bytes: number): string {
  if (bytes <= 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Calculate size difference percentage: e.g. -68%
 */
export function calculateSavings(originalBytes: number, processedBytes: number): {
  diffBytes: number;
  percent: number;
  isSmaller: boolean;
} {
  const diffBytes = originalBytes - processedBytes;
  const percent = originalBytes > 0 ? Math.round((diffBytes / originalBytes) * 100) : 0;
  return {
    diffBytes,
    percent,
    isSmaller: diffBytes > 0,
  };
}

/**
 * Convert an array of Blob / File items into standard File objects with appropriate MIME types.
 */
export function ensureFileList(
  items: Array<{ blob: Blob; name: string; size?: number } | File>,
  fallbackMime: string = "image/png"
): File[] {
  return items.map((item) => {
    if (item instanceof File) return item;
    const type = item.blob.type || fallbackMime;
    return new File([item.blob], item.name, {
      type,
      lastModified: Date.now(),
    });
  });
}

/**
 * Save images to the workflow bridge and initiate handoff to the target tool.
 * Handles both in-place Studio Workspace tab switches (0ms) and multi-route navigation.
 */
export async function executeWorkflowHandoff({
  files,
  sourceTool,
  sourceToolLabel,
  targetTool,
}: {
  files: Array<{ blob: Blob; name: string } | File>;
  sourceTool: string;
  sourceToolLabel: string;
  targetTool: WorkflowToolKey;
}): Promise<void> {
  if (typeof window === "undefined") return;

  const standardFiles = ensureFileList(files);
  const targetConfig = WORKFLOW_TOOLS_CONFIG[targetTool];

  // 1. In-memory cache for ultra-fast local retrieval
  window.__SNAPIMG_WORKFLOW_CACHE__ = {
    sourceTool,
    sourceToolLabel,
    targetTool,
    files: standardFiles,
    createdAt: Date.now(),
  };

  // 2. Set synchronous session marker for destination components to inspect
  try {
    sessionStorage.setItem(SESSION_FLAG, targetTool);
  } catch (err) {
    console.warn("SessionStorage not available", err);
  }

  // 3. Persist into IndexedDB for cross-page persistence
  try {
    const db = await openDatabase();
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);

    const record: StoredWorkflowRecord = {
      id: "active",
      sourceTool,
      sourceToolLabel,
      targetTool,
      items: standardFiles.map((f) => ({
        name: f.name,
        type: f.type,
        size: f.size,
        blob: f,
        lastModified: f.lastModified,
      })),
      createdAt: Date.now(),
    };

    store.put(record);

    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    console.warn("Failed to persist to IndexedDB, fallback to memory cache:", err);
  }

  // 4. Check if we are inside StudioWorkspace (homepage tabbed view)
  const isStudioPresent = !!document.getElementById("studio");
  if (isStudioPresent && targetConfig.studioTab) {
    // Dispatch in-page tab switch event for instant 0ms handoff
    window.dispatchEvent(
      new CustomEvent("snapimg:studio-handoff", {
        detail: {
          targetTab: targetConfig.studioTab,
          sourceToolLabel,
          files: standardFiles,
        },
      })
    );
    return;
  }

  // 5. Standalone navigation with workflow flag
  const targetUrl = `${targetConfig.route}?workflow=1&from=${encodeURIComponent(sourceTool)}`;
  window.location.href = targetUrl;
}

/**
 * Retrieve and consume any pending workflow images for the current tool.
 * Cleans up the storage so subsequent page reloads don't re-trigger.
 */
export async function consumeWorkflowImages(
  expectedTool?: WorkflowToolKey
): Promise<{
  files: File[];
  sourceTool: string;
  sourceToolLabel: string;
} | null> {
  if (typeof window === "undefined") return null;

  // Check 1: In-memory cache first
  const memoryCache = window.__SNAPIMG_WORKFLOW_CACHE__;
  if (memoryCache && (!expectedTool || memoryCache.targetTool === expectedTool)) {
    // Only consume if reasonably fresh (within last 5 minutes)
    if (Date.now() - memoryCache.createdAt < 5 * 60 * 1000) {
      window.__SNAPIMG_WORKFLOW_CACHE__ = null;
      try {
        sessionStorage.removeItem(SESSION_FLAG);
      } catch {}
      // Async clean of IndexedDB in background
      clearWorkflowStorage().catch(() => {});
      return {
        files: memoryCache.files,
        sourceTool: memoryCache.sourceTool,
        sourceToolLabel: memoryCache.sourceToolLabel,
      };
    }
  }

  // Check 2: IndexedDB
  try {
    const db = await openDatabase();
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);

    const getReq = store.get("active");

    const record = await new Promise<StoredWorkflowRecord | undefined>((resolve, reject) => {
      getReq.onsuccess = () => resolve(getReq.result);
      getReq.onerror = () => reject(getReq.error);
    });

    if (!record) return null;

    if (expectedTool && record.targetTool !== expectedTool) {
      return null;
    }

    // Check expiration (5 minutes)
    if (Date.now() - record.createdAt > 5 * 60 * 1000) {
      store.delete("active");
      return null;
    }

    // Reconstruct File objects
    const files = record.items.map(
      (item) =>
        new File([item.blob], item.name, {
          type: item.type || "image/png",
          lastModified: item.lastModified || Date.now(),
        })
    );

    // Delete active record after consuming
    store.delete("active");
    try {
      sessionStorage.removeItem(SESSION_FLAG);
    } catch {}

    return {
      files,
      sourceTool: record.sourceTool,
      sourceToolLabel: record.sourceToolLabel,
    };
  } catch (err) {
    console.warn("Error reading from workflow IndexedDB:", err);
    return null;
  }
}

/**
 * Check synchronously if a workflow handoff is flagged in this session
 */
export function hasPendingWorkflowSession(expectedTool?: WorkflowToolKey): boolean {
  if (typeof window === "undefined") return false;
  try {
    const flag = sessionStorage.getItem(SESSION_FLAG);
    if (!flag) return false;
    return expectedTool ? flag === expectedTool : true;
  } catch {
    return false;
  }
}

/**
 * Clear the workflow store completely
 */
export async function clearWorkflowStorage(): Promise<void> {
  if (typeof window === "undefined") return;
  window.__SNAPIMG_WORKFLOW_CACHE__ = null;
  try {
    sessionStorage.removeItem(SESSION_FLAG);
    const db = await openDatabase();
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).clear();
  } catch {}
}
