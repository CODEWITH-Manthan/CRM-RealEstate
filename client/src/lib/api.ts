export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta: PageMeta | null;
}

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface FieldError {
  field: string;
  message: string;
}

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '/api/v1';

let accessToken: string | null = null;
let onSessionExpired: (() => void) | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function getAccessToken(): string | null {
  return accessToken;
}

/** Called when the session cannot be renewed (the user must sign in again). */
export function setSessionExpiredHandler(handler: (() => void) | null) {
  onSessionExpired = handler;
}

export class ApiError extends Error {
  status: number;
  code?: string;
  errors: FieldError[];
  constructor(status: number, message: string, code?: string, errors: FieldError[] = []) {
    super(message);
    this.status = status;
    this.code = code;
    this.errors = errors;
  }

  /** Message plus any field errors, for display. */
  get detail(): string {
    if (this.errors.length === 0) return this.message;
    return `${this.message}: ${this.errors.map((e) => (e.field ? `${e.field} ${e.message}` : e.message)).join('; ')}`;
  }
}

export function errorText(err: unknown): string {
  if (err instanceof ApiError) return err.detail;
  return err instanceof Error ? err.message : 'Something went wrong.';
}

type Payload<T> = (ApiResponse<T> & { code?: string; errors?: FieldError[] }) | null;

async function send<T>(path: string, init: RequestInit): Promise<{ response: Response; payload: Payload<T> }> {
  const headers = new Headers(init.headers);
  if (!headers.has('Content-Type') && init.body) headers.set('Content-Type', 'application/json');
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);

  const response = await fetch(`${API_BASE_URL}${path}`, { ...init, headers, credentials: 'include' });
  const payload = (await response.json().catch(() => null)) as Payload<T>;
  return { response, payload };
}

let refreshing: Promise<boolean> | null = null;

/** Exchange the httpOnly refresh cookie for a new access token. Concurrent callers share one call. */
export function refreshAccessToken(): Promise<boolean> {
  refreshing ??= send<{ accessToken: string }>('/auth/refresh', { method: 'POST' })
    .then(({ response, payload }) => {
      if (!response.ok || !payload?.success) return false;
      accessToken = payload.data.accessToken;
      return true;
    })
    .catch(() => false)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<ApiResponse<T>> {
  let { response, payload } = await send<T>(path, init);

  // Access tokens last 15 minutes: renew once and retry, unless this was an auth call itself.
  if (response.status === 401 && !path.startsWith('/auth/')) {
    if (await refreshAccessToken()) {
      ({ response, payload } = await send<T>(path, init));
    } else {
      accessToken = null;
      onSessionExpired?.();
    }
  }

  if (!response.ok || !payload?.success) {
    throw new ApiError(
      response.status,
      payload?.message ?? `Request failed (${response.status})`,
      payload?.code,
      payload?.errors ?? [],
    );
  }
  return payload;
}

/** Build a query string, dropping empty values. */
export function qs(params: Record<string, string | number | undefined | null>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') search.set(key, String(value));
  }
  const text = search.toString();
  return text ? `?${text}` : '';
}

export const get = <T>(path: string) => apiRequest<T>(path);
export const post = <T>(path: string, body: unknown) =>
  apiRequest<T>(path, { method: 'POST', body: JSON.stringify(body) });
export const patch = <T>(path: string, body: unknown) =>
  apiRequest<T>(path, { method: 'PATCH', body: JSON.stringify(body) });
