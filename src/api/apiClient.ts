const TOKEN_STORAGE_KEY = 'contentsim:token';
const DEFAULT_API_DELAY_MS = 1000;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(message: string, status: number, code: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export async function apiRequest<T>(
  path: string,
  options?: {
    method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
    body?: unknown;
    auth?: boolean;
    minDelayMs?: number;
  },
): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (options?.auth !== false && token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const delayMs = options?.minDelayMs ?? DEFAULT_API_DELAY_MS;
  const [response] = await Promise.all([
    fetch(path, {
      method: options?.method ?? 'GET',
      headers,
      body: options?.body !== undefined ? JSON.stringify(options.body) : undefined,
    }),
    delayMs > 0 ? sleep(delayMs) : Promise.resolve(),
  ]);

  const payload = (await response.json().catch(() => ({}))) as {
    error?: { code?: string; message?: string };
  };

  if (!response.ok) {
    throw new ApiClientError(
      payload.error?.message ?? 'Request failed',
      response.status,
      payload.error?.code ?? 'API_ERROR',
    );
  }

  return payload as T;
}
