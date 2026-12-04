// Klien HTTP untuk backend Wedding+ (NestJS).
// Respons sukses dibungkus: { success, message, statusCode, data }
// Daftar berpaginasi:       data = { data: [...], meta: { page, limit, total, totalPages } }
// Error:                    { message, error, statusCode } (message bisa berupa array)

export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';
const BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1').replace(/\/$/, '');

// File statis (mis. avatar) disajikan dari origin server, bukan dari prefix /api/v1.
const ORIGIN = BASE_URL.replace(/\/api\/v\d+$/, '');
export function assetUrl(path) {
  if (!path) return null;
  if (/^(https?:|blob:|data:)/.test(path)) return path;
  return `${ORIGIN}${path}`;
}

const STORAGE_KEY = 'wpAdminSession';

export const session = {
  get() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || null;
    } catch {
      return null;
    }
  },
  set(value) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    } catch {
      /* storage tidak tersedia */
    }
  },
  clear() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* storage tidak tersedia */
    }
  },
};

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function toMessage(body, fallback) {
  const m = body?.message;
  if (Array.isArray(m)) return m.join(', ');
  return m || fallback;
}

let onUnauthorized = () => {};
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

let refreshing = null;
async function refreshAccessToken() {
  const current = session.get();
  if (!current?.refreshToken) throw new ApiError('Sesi berakhir', 401);
  if (!refreshing) {
    refreshing = fetch(`${BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: current.refreshToken }),
    })
      .then(async (res) => {
        const body = await res.json().catch(() => null);
        if (!res.ok) throw new ApiError(toMessage(body, 'Sesi berakhir'), res.status);
        const data = body.data;
        session.set({ ...current, accessToken: data.accessToken, refreshToken: data.refreshToken });
        return data.accessToken;
      })
      .finally(() => {
        refreshing = null;
      });
  }
  return refreshing;
}

function buildQuery(params) {
  const qs = new URLSearchParams();
  Object.entries(params || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') qs.append(k, String(v));
  });
  const s = qs.toString();
  return s ? `?${s}` : '';
}

export async function request(path, { method = 'GET', params, body, auth = true } = {}, retried = false) {
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
  const headers = isForm ? {} : { 'Content-Type': 'application/json' };
  const current = session.get();
  if (auth && current?.accessToken) headers.Authorization = `Bearer ${current.accessToken}`;

  let res;
  try {
    res = await fetch(`${BASE_URL}${path}${buildQuery(params)}`, {
      method,
      headers,
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('Tidak dapat terhubung ke server. Periksa koneksi atau alamat API.', 0);
  }

  if (res.status === 401 && auth && !retried && path !== '/auth/login') {
    try {
      await refreshAccessToken();
      return request(path, { method, params, body, auth }, true);
    } catch {
      onUnauthorized();
      throw new ApiError('Sesi berakhir, silakan masuk kembali.', 401);
    }
  }

  if (res.status === 204) return null;

  const json = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(toMessage(json, `Terjadi kesalahan (${res.status})`), res.status);
  return json?.data ?? null;
}
