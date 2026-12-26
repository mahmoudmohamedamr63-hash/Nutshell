import { ApiError } from "@/lib/apiError";
import { demoRequest } from "@/lib/mock/demoApi";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

/**
 * True while no backend is configured. Requests are then answered locally by `lib/mock/demoApi.ts`,
 * so every screen can be used without the API running. Set NEXT_PUBLIC_API_URL to talk to the real one.
 */
export const IS_DEMO = !API_URL;

export { ApiError };

type RequestOptions = Omit<RequestInit, "body"> & { body?: unknown };

/** The API answers errors with { detail: "text" } (FastAPI would also send { detail: [{ msg, ... }] } for validation errors). */
async function readErrorMessage(response: Response): Promise<string> {
  try {
    const data: { detail?: unknown } = await response.json();
    if (typeof data.detail === "string") return data.detail;
    if (Array.isArray(data.detail) && typeof data.detail[0]?.msg === "string") return data.detail[0].msg;
  } catch {
    // The body was empty or not JSON: fall back to the status text.
  }
  return response.statusText || "Request failed";
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  if (IS_DEMO) return demoRequest<T>(path, options.method ?? "GET", options.body);

  const { body, headers, ...rest } = options;

  const response = await fetch(`${API_URL}${path}`, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...(headers ?? {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    credentials: "include",
  });

  if (!response.ok) throw new ApiError(await readErrorMessage(response), response.status);

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}
