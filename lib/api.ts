export type User = { id: string; email: string; full_name: string; student_number?: string | null; role: "teacher" | "student" };
export type Course = { id: string; code: string; name: string; active: boolean };
export type Assignment = { id: string; course_id: string; title: string; instructions: string; due_at: string; max_file_size_mb: number; status: "open" | "closed" };
export type Submission = { id: string; assignment_id: string; student_id: string; student_name?: string | null; student_email?: string | null; file_name: string; submitted_at: string };
export type CheckRun = { id: string; assignment_id: string; process_count: number; threshold: number; status: "queued" | "running" | "completed" | "failed"; pair_count: number; runtime_seconds: number | null; error_message: string | null; created_at: string; completed_at: string | null };
export type Pair = { id: string; submission_a_id: string; student_a_name: string; file_a: string; submission_b_id: string; student_b_name: string; file_b: string; score: number; flagged: boolean };

const API_ROOT = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:10000/api/v1").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(message: string, readonly status: number) { super(message); this.name = "ApiError"; }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("copycheck.accessToken");
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }
  if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  const response = await fetch(`${API_ROOT}/${path.replace(/^\//, "")}`, { ...options, headers, cache: "no-store" });
  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try { const body = await response.json(); message = body.detail || message; } catch { /* keep status message */ }
    if (response.status === 401 && typeof window !== "undefined") localStorage.removeItem("copycheck.accessToken");
    throw new ApiError(message, response.status);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export const api = {
  login: (email: string, password: string) => request<{ access_token: string; token_type: string; user: User }>("auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  me: () => request<User>("auth/me"),
  courses: () => request<Course[]>("courses"),
  createCourse: (data: { code: string; name: string }) => request<Course>("courses", { method: "POST", body: JSON.stringify(data) }),
  students: (courseId: string) => request<User[]>(`courses/${courseId}/students`),
  addStudent: (courseId: string, data: { full_name: string; student_number: string; email: string; temporary_password: string }) => request<User>(`courses/${courseId}/students`, { method: "POST", body: JSON.stringify(data) }),
  removeStudent: (courseId: string, studentId: string) => request<void>(`courses/${courseId}/students/${studentId}`, { method: "DELETE" }),
  archiveCourse: (courseId: string) => request<void>(`courses/${courseId}`, { method: "DELETE" }),
  assignments: () => request<Assignment[]>("assignments"),
  courseAssignments: (courseId: string) => request<Assignment[]>(`courses/${courseId}/assignments`),
  assignment: (id: string) => request<Assignment>(`assignments/${id}`),
  createAssignment: (data: { course_id: string; title: string; instructions: string; due_at: string; max_file_size_mb: number }) => request<Assignment>("assignments", { method: "POST", body: JSON.stringify(data) }),
  submissions: (id: string) => request<Submission[]>(`assignments/${id}/submissions`),
  mySubmission: (id: string) => request<Submission | null>(`assignments/${id}/my-submission`),
  submitPdf: (id: string, file: File) => { const form = new FormData(); form.set("file", file); return request<Submission>(`assignments/${id}/submissions`, { method: "POST", body: form }); },
  startCheck: (id: string, process_count: number, threshold: number) => request<CheckRun>(`assignments/${id}/checks`, { method: "POST", body: JSON.stringify({ process_count, threshold }) }),
  check: (id: string) => request<CheckRun>(`checks/${id}`),
  checks: (assignmentId: string) => request<CheckRun[]>(`assignments/${assignmentId}/checks`),
  pairs: (runId: string) => request<Pair[]>(`checks/${runId}/pairs`),
  myResults: () => request<Array<{ assignment_id: string; title: string; submitted_at: string; status: string; highest_similarity: number | null }>>("results/me"),
};

export async function submissionPdf(id: string): Promise<Blob> {
  const token = localStorage.getItem("copycheck.accessToken");
  const response = await fetch(`${API_ROOT}/submissions/${id}/file`, { headers: token ? { Authorization: `Bearer ${token}` } : {}, cache: "no-store" });
  if (!response.ok) throw new ApiError("Could not load the submitted PDF.", response.status);
  return response.blob();
}
export function saveSession(token: string) { localStorage.setItem("copycheck.accessToken", token); }
export function clearSession() { localStorage.removeItem("copycheck.accessToken"); }
export function hasSession() { return typeof window !== "undefined" && !!localStorage.getItem("copycheck.accessToken"); }


