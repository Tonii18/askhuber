import { mockChatResponse, mockNoEvidenceResponse } from "@/lib/mock";
import type {
  ApiErrorKind,
  ChatRequest,
  ChatResponse,
  IngestRequest,
  IngestResponse,
} from "@/types/api";

// Next.js only inlines NEXT_PUBLIC_ variables when they are read literally.
const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");
const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";

const CHAT_TIMEOUT_MS = 60_000;
// Ingestion transcribes and embeds a whole episode.
const INGEST_TIMEOUT_MS = 180_000;
const MOCK_DELAY_MS = 5_000;

export class ApiError extends Error {
  constructor(
    readonly kind: ApiErrorKind,
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function isChatResponse(value: unknown): value is ChatResponse {
  if (typeof value !== "object" || value === null) return false;
  if (!("response" in value) || !("source" in value)) return false;
  return (
    (typeof value.response === "string" || value.response === null) &&
    Array.isArray(value.source)
  );
}

/** In mock mode, "error" or "empty" in the question forces that state. */
async function mockDelay(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, MOCK_DELAY_MS));
}

async function mockAsk(question: string): Promise<ChatResponse> {
  await mockDelay();
  const text = question.toLowerCase();
  if (text.includes("error")) {
    throw new ApiError("server", "Simulated server error (mock mode).", 500);
  }
  if (text.includes("empty")) return mockNoEvidenceResponse;
  return mockChatResponse;
}

function httpError(status: number): ApiError {
  if (status === 422) {
    return new ApiError("validation", "The server rejected the request as invalid.", status);
  }
  return new ApiError(
    "server",
    `The server could not complete the request (error ${status}).`,
    status,
  );
}

interface PostOptions {
  path: "/chat" | "/ingest";
  body: ChatRequest | IngestRequest;
  headers?: Record<string, string>;
  timeoutMs: number;
  timeoutMessage: string;
  networkMessage: string;
}

async function post(options: PostOptions): Promise<unknown> {
  if (!API_URL) {
    throw new ApiError("config", "NEXT_PUBLIC_API_URL is not configured.");
  }

  try {
    const res = await fetch(`${API_URL}${options.path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...options.headers },
      body: JSON.stringify(options.body),
      signal: AbortSignal.timeout(options.timeoutMs),
    });
    if (!res.ok) throw httpError(res.status);
    return await res.json();
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof DOMException && error.name === "TimeoutError") {
      throw new ApiError("timeout", options.timeoutMessage);
    }
    if (error instanceof SyntaxError) {
      throw new ApiError("invalid_response", "The server sent an invalid response.");
    }
    throw new ApiError("network", options.networkMessage);
  }
}

export async function askQuestion(question: string): Promise<ChatResponse> {
  if (USE_MOCK) return mockAsk(question);

  const data = await post({
    path: "/chat",
    body: { question },
    timeoutMs: CHAT_TIMEOUT_MS,
    timeoutMessage: "The server took too long to respond.",
    networkMessage: "Could not reach the server. Check that it is running.",
  });

  if (!isChatResponse(data)) {
    throw new ApiError("invalid_response", "The server sent an invalid response.");
  }
  return data;
}

export async function ingestVideo(
  request: IngestRequest,
  secretKey: string,
): Promise<IngestResponse> {
  if (USE_MOCK) {
    await mockDelay();
    return null;
  }

  await post({
    path: "/ingest",
    body: request,
    headers: { "secret-key": secretKey },
    timeoutMs: INGEST_TIMEOUT_MS,
    timeoutMessage: "No response yet. Ingestion may still finish, so check before retrying.",
    // Unhandled backend errors arrive without CORS headers and look like network failures.
    networkMessage: "Ingestion failed or the server is unreachable. Check the backend logs.",
  });
  return null;
}
