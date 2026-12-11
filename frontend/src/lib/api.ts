const rawBase =
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_API_BASE ||
  "http://127.0.0.1:8000";

export const API_BASE = rawBase.endsWith("/api/v1")
  ? rawBase
  : `${rawBase.replace(/\/$/, "")}/api/v1`;

export type DataSourceMode = "live" | "demo";

let currentMode: DataSourceMode = "live";
const listeners = new Set<(mode: DataSourceMode) => void>();

export function getDataMode(): DataSourceMode {
  return currentMode;
}

export function subscribeDataMode(cb: (mode: DataSourceMode) => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function notifyMode(next: DataSourceMode) {
  if (currentMode !== next) {
    currentMode = next;
    listeners.forEach((cb) => cb(next));
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("ayurgraph:data-mode", { detail: next }));
    }
  }
}

function isRemoteWithLocalFallback(): boolean {
  if (typeof window === "undefined") return false;
  const host = window.location.hostname;
  const isBrowserLocal = host === "localhost" || host === "127.0.0.1";
  const pointsToLocalApi =
    API_BASE.startsWith("http://127.0.0.1") || API_BASE.startsWith("http://localhost");
  return !isBrowserLocal && pointsToLocalApi;
}

/**
 * Unified API wrapper: queries live FastAPI first and falls back to the structured
 * AYURGRAPH-X demonstration dataset whenever the backend is unreachable or offline
 * (e.g., Vercel preview/production before NEXT_PUBLIC_API_URL is linked to Render).
 */
export async function apiFetch(input: string, options?: RequestInit): Promise<Response> {
  const url =
    input.startsWith("http://") || input.startsWith("https://")
      ? input
      : `${API_BASE}${input.startsWith("/") ? input : `/${input}`}`;

  // Never simulate ElevenLabs audio synthesis when disabled
  const isVoiceSpeak = url.includes("/voice/speak");

  if (!isRemoteWithLocalFallback()) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3800);
    const parentSignal = options?.signal;
    if (parentSignal) {
      if (parentSignal.aborted) controller.abort();
      else parentSignal.addEventListener("abort", () => controller.abort(), { once: true });
    }

    try {
      const res = await fetch(url, {
        ...options,
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      if (res.ok || isVoiceSpeak) {
        notifyMode("live");
        return res;
      }
    } catch {
      clearTimeout(timeoutId);
      if (parentSignal?.aborted) {
        throw new DOMException("Aborted", "AbortError");
      }
      if (isVoiceSpeak) {
        throw new Error("Voice synthesis requires live backend with ELEVENLABS_API_KEY");
      }
    }
  } else if (isVoiceSpeak) {
    throw new Error("Voice synthesis requires live backend URL");
  }

  notifyMode("demo");
  const { resolveDemoFallbackResponse } = await import("./demoDataset");
  return resolveDemoFallbackResponse(url, options);
}

export async function fetchFromApi<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;
  const res = await apiFetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers || {}),
    },
  });
  if (!res.ok) {
    throw new Error(`API error ${res.status}: ${res.statusText}`);
  }
  return (await res.json()) as T;
}
