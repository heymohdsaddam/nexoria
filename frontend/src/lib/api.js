const API_BASE_URL = (import.meta.env.VITE_API_URL ?? "").replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(message, { status, problem } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.problem = problem;
  }
}

export function getApiUrl(path) {
  return `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

async function readResponseBody(response) {
  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("json")) {
    return response.json();
  }

  return response.text();
}

function getErrorMessage(body, status) {
  if (body && typeof body === "object") {
    return body.detail || body.title || `Request failed with status ${status}`;
  }

  if (typeof body === "string" && body.trim()) {
    return body;
  }

  return `Request failed with status ${status}`;
}

export async function apiRequest(path, options = {}) {
  const response = await fetch(getApiUrl(path), {
    ...options,
    credentials: "include",
    headers: {
      ...options.headers,
    },
  });
  const body = await readResponseBody(response);

  if (!response.ok) {
    throw new ApiError(getErrorMessage(body, response.status), {
      status: response.status,
      problem: body && typeof body === "object" ? body : undefined,
    });
  }

  return body;
}

function getCsrfToken() {
  const cookie = document.cookie
    .split(";")
    .map((item) => item.trim())
    .find((item) => item.startsWith("XSRF-TOKEN="));

  return cookie ? decodeURIComponent(cookie.slice("XSRF-TOKEN=".length)) : null;
}

export async function getCurrentUser() {
  try {
    const user = await apiRequest("/api/auth/me");
    if (!user || typeof user !== "object" || Array.isArray(user)) {
      throw new ApiError(
        "The authentication endpoint returned an invalid user response. Check VITE_API_URL.",
        { status: 200 },
      );
    }

    return user;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return null;
    }

    throw error;
  }
}

export function logout() {
  const csrfToken = getCsrfToken();

  return apiRequest("/api/auth/logout", {
    method: "POST",
    headers: csrfToken ? { "X-XSRF-TOKEN": csrfToken } : {},
  });
}
