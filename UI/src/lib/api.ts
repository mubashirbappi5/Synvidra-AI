const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://127.0.0.1:8001";

const DEVICE_ID_KEY = "synvidra-device-id";

function getDeviceId(): string {
  if (typeof window === "undefined") return "";
  let id = localStorage.getItem(DEVICE_ID_KEY);
  if (!id) {
    id =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `dev-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(DEVICE_ID_KEY, id);
  }
  return id;
}

function deviceHeaders(extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = {
    "ngrok-skip-browser-warning": "true",
    ...extra,
  };
  const deviceId = getDeviceId();
  if (deviceId) {
    headers["X-Device-ID"] = deviceId;
  }
  return headers;
}

export type MeetingStatus = "pending" | "processing" | "completed" | "failed";

export interface MeetingListItem {
  id: string;
  title: string | null;
  source_type: "youtube" | "upload" | string;
  source_value: string;
  status: MeetingStatus;
  created_at: string;
}

export interface MeetingDetail extends MeetingListItem {
  current_step: string | null;
  error_message: string | null;
  transcript: string | null;
  summary: string | null;
  action_items: string | null;
  decisions: string | null;
  questions: string | null;
}

export interface AnalyzeResponse {
  meeting_id: string;
  status: MeetingStatus;
  message: string;
}

export interface AskQuestionResponse {
  meeting_id: string;
  question: string;
  answer: string;
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data?.detail) detail = data.detail;
    } catch {
      // ignore non-JSON errors
    }
    throw new Error(detail);
  }
  return res.json() as Promise<T>;
}

export async function listMeetings(): Promise<MeetingListItem[]> {
  const res = await fetch(`${API_BASE}/api/v1/meetings`, {
    cache: "no-store",
    headers: deviceHeaders(),
  });
  return handleResponse<MeetingListItem[]>(res);
}

export async function getMeeting(id: string): Promise<MeetingDetail> {
  const res = await fetch(`${API_BASE}/api/v1/meetings/${id}`, {
    cache: "no-store",
    headers: deviceHeaders(),
  });
  return handleResponse<MeetingDetail>(res);
}

export async function analyzeUrl(url: string, translate: boolean): Promise<AnalyzeResponse> {
  const res = await fetch(`${API_BASE}/api/v1/meetings/analyze-url`, {
    method: "POST",
    headers: deviceHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ url, translate }),
  });
  return handleResponse<AnalyzeResponse>(res);
}

export async function analyzeFile(file: File, translate: boolean): Promise<AnalyzeResponse> {
  const form = new FormData();
  form.append("file", file);
  form.append("translate", String(translate));
  const res = await fetch(`${API_BASE}/api/v1/meetings/analyze-file`, {
    method: "POST",
    headers: deviceHeaders(),
    body: form,
  });
  return handleResponse<AnalyzeResponse>(res);
}

export async function askQuestion(
  meetingId: string,
  question: string
): Promise<AskQuestionResponse> {
  const res = await fetch(`${API_BASE}/api/v1/meetings/${meetingId}/ask`, {
    method: "POST",
    headers: deviceHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ question }),
  });
  return handleResponse<AskQuestionResponse>(res);
}

export async function deleteMeeting(meetingId: string): Promise<void> {
  const res = await fetch(`${API_BASE}/api/v1/meetings/${meetingId}`, {
    method: "DELETE",
    headers: deviceHeaders(),
  });
  await handleResponse<{ message: string }>(res);
}
