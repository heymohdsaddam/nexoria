const API_BASE_URL = (
  import.meta.env.VITE_API_URL ?? "http://localhost:8080"
).replace(/\/+$/, "");

// ==================== CONSTANTS ====================

export const IndexStatus = Object.freeze({
  PENDING: "PENDING",
  INDEXING: "INDEXING",
  READY: "READY",
  FAILED: "FAILED",
});

export const MessageRole = Object.freeze({
  USER: "USER",
  ASSISTANT: "ASSISTANT",
});

// ==================== DATA MODELS ====================

export function createUser(data = {}) {
  return {
    id: data.id ?? "",
    githubId: data.githubId ?? 0,
    githubUsername: data.githubUsername ?? "",
    displayName: data.displayName ?? "",
    avatarUrl: data.avatarUrl ?? null,
  };
}

export function createRepository(data = {}) {
  return {
    id: data.id ?? "",
    githubRepoId: data.githubRepoId ?? 0,
    owner: data.owner ?? "",
    name: data.name ?? "",
    fullName: data.fullName ?? "",
    isPrivate: data.isPrivate ?? false,
    defaultBranch: data.defaultBranch ?? "main",
    language: data.language ?? null,
    htmlUrl: data.htmlUrl ?? null,
    description: data.description ?? null,
    indexStatus: data.indexStatus ?? IndexStatus.PENDING,
    indexedAt: data.indexedAt ?? null,
    chunkCount: data.chunkCount ?? 0,
    filesTotal: data.filesTotal ?? 0,
    filesProcessed: data.filesProcessed ?? 0,
    errorMessage: data.errorMessage ?? null,
  };
}

export function createIndexStatusResponse(data = {}) {
  return {
    repositoryId: data.repositoryId ?? "",
    indexStatus: data.indexStatus ?? IndexStatus.PENDING,
    filesTotal: data.filesTotal ?? 0,
    filesProcessed: data.filesProcessed ?? 0,
    chunkCount: data.chunkCount ?? 0,
    indexedAt: data.indexedAt ?? null,
    errorMessage: data.errorMessage ?? null,
  };
}

export function createChatSession(data = {}) {
  return {
    id: data.id ?? "",
    repositoryId: data.repositoryId ?? "",
    title: data.title ?? "",
    createdAt: data.createdAt ?? "",
  };
}

export function createCitation(data = {}) {
  return {
    filePath: data.filePath ?? "",
    startLine: data.startLine ?? null,
    endLine: data.endLine ?? null,
    language: data.language ?? null,
  };
}

export function createChatMessage(data = {}) {
  return {
    id: data.id ?? "",
    role: data.role ?? MessageRole.USER,
    content: data.content ?? "",
    citations: Array.isArray(data.citations)
      ? data.citations.map(createCitation)
      : [],
    createdAt: data.createdAt ?? "",
  };
}

// ==================== CUSTOM ERROR ====================

export class ApiError extends Error {
  constructor(message, { status, problem, cause } = {}) {
    super(message, { cause });

    this.name = "ApiError";
    this.status = status;
    this.problem = problem;
  }
}

// ==================== URL UTILITIES ====================

export function getApiUrl(path) {
  return `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function getGithubLoginUrl() {
  return getApiUrl("/oauth2/authorization/github");
}

// ==================== CSRF PROTECTION ====================

function getCsrfToken() {
  const cookie = document.cookie
    .split(";")
    .map((item) => item.trim())
    .find((item) => item.startsWith("XSRF-TOKEN="));

  return cookie ? decodeURIComponent(cookie.slice("XSRF-TOKEN=".length)) : null;
}

// ==================== RESPONSE HANDLING ====================

async function readResponseBody(response) {
  if (response.status === 204 || response.status === 205) {
    return null;
  }

  const text = await response.text();

  if (!text.trim()) {
    return null;
  }

  const contentType = response.headers.get("content-type")?.toLowerCase() ?? "";

  if (contentType.includes("json")) {
    try {
      return JSON.parse(text);
    } catch (error) {
      // Preserve the response status for unsuccessful requests.
      if (!response.ok) {
        return text;
      }

      throw new ApiError("Invalid JSON response from server.", {
        status: response.status,
        cause: error,
      });
    }
  }

  return text;
}

function getErrorMessage(body, status) {
  const fallback = `Request failed with status ${status}`;

  if (body && typeof body === "object") {
    const message = [body.detail, body.message, body.error, body.title].find(
      (value) => typeof value === "string" && value.trim(),
    );

    return message ?? fallback;
  }

  if (typeof body === "string" && body.trim()) {
    // Avoid displaying an entire HTML error page.
    if (body.trim().startsWith("<")) {
      return fallback;
    }

    return body;
  }

  return fallback;
}

// ==================== HTTP CLIENT ====================

export async function apiRequest(path, options = {}) {
  const method = (options.method ?? "GET").toUpperCase();

  const isMutation = !["GET", "HEAD", "OPTIONS"].includes(method);

  const headers = new Headers(options.headers);

  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }

  // Set JSON content type for JSON string request bodies.
  // FormData and other body types are handled by the browser.
  if (typeof options.body === "string" && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  // Attach CSRF token to requests that modify data.
  if (isMutation) {
    const csrfToken = getCsrfToken();

    if (csrfToken) {
      headers.set("X-XSRF-TOKEN", csrfToken);
    }
  }

  let response;

  try {
    response = await fetch(getApiUrl(path), {
      ...options,
      method,
      credentials: "include",
      headers,
    });
  } catch (error) {
    // Preserve intentionally cancelled requests.
    if (error.name === "AbortError" || options.signal?.aborted) {
      throw error;
    }

    throw new ApiError(
      "Unable to connect to the server. Check your connection.",
      { cause: error },
    );
  }

  const body = await readResponseBody(response);

  if (!response.ok) {
    throw new ApiError(getErrorMessage(body, response.status), {
      status: response.status,
      problem: body && typeof body === "object" ? body : undefined,
    });
  }

  return body;
}

// ==================== AUTHENTICATION ====================

export async function getCurrentUser() {
  try {
    const user = await apiRequest("/api/auth/me");

    if (
      !user ||
      typeof user !== "object" ||
      Array.isArray(user) ||
      typeof user.id !== "string" ||
      !user.id.trim() ||
      typeof user.githubUsername !== "string" ||
      !user.githubUsername.trim()
    ) {
      throw new ApiError(
        "The authentication endpoint returned an invalid user response.",
        { status: 200 },
      );
    }

    return user;
  } catch (error) {
    // An unauthenticated visitor is not an application error.
    if (error instanceof ApiError && error.status === 401) {
      return null;
    }

    throw error;
  }
}

export function logout() {
  return apiRequest("/api/auth/logout", {
    method: "POST",
  });
}

// ==================== API ENDPOINTS ====================

export const api = {
  // Authentication
  me: getCurrentUser,

  logout,

  // Repositories
  listRepos: (refresh = false) => apiRequest(`/api/repos?refresh=${refresh}`),

  getRepo: (id) => apiRequest(`/api/repos/${encodeURIComponent(id)}`),

  // Repository indexing
  startIndex: (id) =>
    apiRequest(`/api/repos/${encodeURIComponent(id)}/index`, {
      method: "POST",
    }),

  resetIndex: (id) =>
    apiRequest(`/api/repos/${encodeURIComponent(id)}/reset-index`, {
      method: "POST",
    }),

  indexStatus: (id) =>
    apiRequest(`/api/repos/${encodeURIComponent(id)}/status`),

  // Chat sessions
  createSession: (repositoryId, title) =>
    apiRequest("/api/chat/sessions", {
      method: "POST",
      body: JSON.stringify({
        repositoryId,
        title,
      }),
    }),

  listSessions: (repositoryId) =>
    apiRequest(
      `/api/chat/sessions?repositoryId=${encodeURIComponent(repositoryId)}`,
    ),

  getMessages: (sessionId) =>
    apiRequest(`/api/chat/sessions/${encodeURIComponent(sessionId)}`),

  deleteSession: (sessionId) =>
    apiRequest(`/api/chat/sessions/${encodeURIComponent(sessionId)}`, {
      method: "DELETE",
    }),

  sendMessage: (sessionId, content, signal) =>
    fetch(getApiUrl(`/api/chat/sessions/${encodeURIComponent(sessionId)}/messages`), {
      method: "POST",
      credentials: "include",
      headers: {
        Accept: "text/event-stream",
        "Content-Type": "application/json",
        ...(getCsrfToken()
          ? { "X-XSRF-TOKEN": getCsrfToken() }
          : {}),
      },
      body: JSON.stringify({ content }),
      signal,
    }),
};
