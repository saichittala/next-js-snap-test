/**
 * Robust AI Engine API Client with multi-candidate network resolution.
 * Resolves connection issues between macOS IPv6 localhost and IPv4 uvicorn,
 * LAN IP addresses, and custom endpoints.
 */

let cachedWorkingBaseUrl: string | null = null;

export function getCandidateBaseUrls(): string[] {
  const candidates: string[] = [];

  // 1. Explicit environment variable if provided
  if (process.env.NEXT_PUBLIC_AI_API_URL) {
    candidates.push(process.env.NEXT_PUBLIC_AI_API_URL.replace(/\/+$/, ""));
  }

  // 2. Previously cached working URL in current session
  if (typeof window !== "undefined") {
    try {
      const stored = sessionStorage.getItem("snapimg_ai_base_url");
      if (stored && !candidates.includes(stored)) {
        candidates.push(stored);
      }
    } catch {
      // Ignore storage errors
    }
  }

  // 3. 127.0.0.1:8000 - explicit IPv4 loopback (bypasses macOS IPv6 ::1 connection refused)
  if (!candidates.includes("http://127.0.0.1:8000")) {
    candidates.push("http://127.0.0.1:8000");
  }

  // 4. Current page hostname if accessing via LAN IP or custom domain
  if (typeof window !== "undefined" && window.location.hostname) {
    const host = window.location.hostname;
    if (host !== "127.0.0.1" && host !== "localhost") {
      const lanUrl = `${window.location.protocol}//${host}:8000`;
      if (!candidates.includes(lanUrl)) {
        candidates.push(lanUrl);
      }
    }
  }

  // 5. localhost:8000
  if (!candidates.includes("http://localhost:8000")) {
    candidates.push("http://localhost:8000");
  }

  return candidates;
}

export function saveWorkingBaseUrl(url: string) {
  cachedWorkingBaseUrl = url;
  if (typeof window !== "undefined") {
    try {
      sessionStorage.setItem("snapimg_ai_base_url", url);
    } catch {
      // Ignore
    }
  }
}

export interface AiApiResponse<T = unknown> {
  ok: boolean;
  data?: T;
  error?: string;
  baseUrl?: string;
}

export async function callAiApi<T = unknown>(
  endpoint: string,
  options: RequestInit = {}
): Promise<AiApiResponse<T>> {
  const normalizedEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const candidates = getCandidateBaseUrls();

  // If we already have a cached working baseUrl, try it first
  const orderedCandidates = cachedWorkingBaseUrl
    ? [cachedWorkingBaseUrl, ...candidates.filter((c) => c !== cachedWorkingBaseUrl)]
    : candidates;

  let lastError = "Could not connect to SnapImg AI Engine on port 8000.";

  for (const baseUrl of orderedCandidates) {
    const fullUrl = `${baseUrl}${normalizedEndpoint}`;
    try {
      const controller = new AbortController();
      // Fast timeout for candidate probing, 20s for active working connection
      const timeoutMs = cachedWorkingBaseUrl === baseUrl ? 20000 : 3500;
      const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

      const mergedOptions: RequestInit = {
        ...options,
        signal: options.signal || controller.signal,
      };

      const response = await fetch(fullUrl, mergedOptions);
      clearTimeout(timeoutId);

      if (!response.ok) {
        let errorDetail = `API error (${response.status}: ${response.statusText})`;
        try {
          const errJson = await response.json();
          if (errJson.detail) {
            errorDetail = typeof errJson.detail === "string" ? errJson.detail : JSON.stringify(errJson.detail);
          }
        } catch {
          // Ignore json parse error
        }
        return {
          ok: false,
          error: errorDetail,
          baseUrl,
        };
      }

      const data = await response.json() as T;
      // Successfully communicated with this backend - remember it
      saveWorkingBaseUrl(baseUrl);

      return {
        ok: true,
        data,
        baseUrl,
      };
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") {
        lastError = "Request timed out while waiting for AI model inference.";
      } else if (err instanceof Error) {
        lastError = err.message || "Failed to fetch from AI backend.";
      } else {
        lastError = "Failed to fetch from AI backend.";
      }
      // Continue to next candidate
    }
  }

  return {
    ok: false,
    error: lastError || "Could not connect to SnapImg AI Engine on port 8000.",
  };
}

export async function checkAiHealth(): Promise<{ healthy: boolean; baseUrl?: string; info?: unknown }> {
  const res = await callAiApi<{ status: string; service: string }>("/health", { method: "GET" });
  if (res.ok && res.data?.status === "healthy") {
    return { healthy: true, baseUrl: res.baseUrl, info: res.data };
  }
  return { healthy: false };
}
