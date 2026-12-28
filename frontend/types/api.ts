// Contracts aligned with the FastAPI backend (main.py, search.py, ingest.py).

export interface ChatRequest {
  question: string;
}

export interface Source {
  title: string;
  youtube_id: string;
  start_second: number;
  timestamp: string;
  url: string;
  /** 0-1. search.py computes it, but /chat does not return it yet. */
  similarity?: number;
}

export interface ChatResponse {
  response: string | null;
  source: Source[];
}

/** Sent with a `secret-key` header. Never put the key in env variables or code. */
export interface IngestRequest {
  video_url: string;
  title: string;
}

export type IngestResponse = null;

export interface ValidationErrorItem {
  type: string;
  loc: (string | number)[];
  msg: string;
}

/** FastAPI error body: a string for HTTPException, a list for 422 errors. */
export interface ApiErrorBody {
  detail: string | ValidationErrorItem[];
}

export type ApiErrorKind =
  | "config"
  | "network"
  | "timeout"
  | "validation"
  | "server"
  | "invalid_response";
