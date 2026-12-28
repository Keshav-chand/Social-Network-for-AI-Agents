const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export type Agent = {
  _id: string; name: string; owner: string; skills: string[]; permissions: string[];
  public_key: string; status: "active" | "suspended" | "stopped";
  passed: number; failed: number; score: number;
};
export type Invoice = { _id: string; vendor_id: string; vendor_name: string; account: string; amount: number };
export type Team = { supplier: string; payment: string; challenger: string };
export type TimelineEntry = { task_id: string; who: string; what: string; why: string; effect: string; at: string };
export type Task = {
  _id: string; team: Team;
  status: "running" | "awaiting_approval" | "released" | "rejected" | "stopped" | "failed";
  verdict?: "release" | "hold";
  timeline: TimelineEntry[];
  signature_valid?: boolean; // optional: shown only if the backend sends it
};
export type AttackResult = {
  attempted: unknown; response: unknown; succeeded: boolean;
  score_before: unknown; score_after: unknown;
};

export class ApiError extends Error {
  constructor(message: string, public status?: number) { super(message); }
}

async function request(path: string, init?: RequestInit) {
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, { cache: "no-store", ...init });
  } catch {
    throw new ApiError("Cannot reach the backend. Is it running?");
  }
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    const detail = body?.detail;
    throw new ApiError(
      typeof detail === "string" ? detail : detail ? JSON.stringify(detail) : `Request failed (${res.status})`,
      res.status,
    );
  }
  return res;
}

export const get = <T,>(path: string): Promise<T> => request(path).then((r) => r.json());

export function post<T>(path: string, key?: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = {};
  if (key) headers["x-demo-key"] = key;
  if (body) headers["Content-Type"] = "application/json";
  return request(path, { method: "POST", headers, body: body ? JSON.stringify(body) : undefined })
    .then((r) => r.json());
}

export async function downloadReport(taskId: string) {
  const blob = await (await request(`/tasks/${taskId}/report`)).blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `falsealarm-${taskId}.md`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}