/**
 * Lightweight request-error formatting for DataTable (no app `@/lib/network` import).
 * Handles Axios-like errors (`response.data`) and plain `Error` values.
 */

function messageFromBody(body: unknown): string | null {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const o = body as Record<string, unknown>;
  const msg = o.message;
  if (typeof msg === "string" && msg.trim()) return msg.trim();
  if (msg != null && typeof msg !== "object") {
    const t = String(msg).trim();
    if (t) return t;
  }
  const code = o.code;
  if (typeof code === "string" && code.trim()) return code.trim();
  return null;
}

function isAxiosLike(
  error: unknown,
): error is {
  response?: { status?: number; statusText?: string; data?: unknown };
  message?: string;
} {
  return Boolean(error && typeof error === "object" && "isAxiosError" in error);
}

/** Toast/UI-friendly message from a failed list fetch. */
export function getRequestErrorMessage(
  error: unknown,
  fallback: string,
): string {
  if (isAxiosLike(error)) {
    const data = error.response?.data;
    if (data != null && typeof data === "object" && !Array.isArray(data)) {
      const msg = messageFromBody(data);
      if (msg) return msg;
    }
    if (typeof data === "string" && data.trim()) {
      const text = data
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim();
      if (text) return text.length > 280 ? `${text.slice(0, 280)}…` : text;
    }
    if (error.response?.status === 404) {
      return error.response.statusText?.trim() || "Not found";
    }
    if (typeof error.message === "string" && error.message.trim()) {
      return error.message.trim();
    }
  }
  if (error instanceof Error && error.message.trim()) {
    return error.message.trim();
  }
  return fallback;
}
