import { request, USE_MOCK, ApiError, session } from './client.js';
import { mockAdmin, mockVendors, mockUsers, mockCategories } from '../mock/data.js';

const vendors = mockVendors.map((v) => ({ ...v, user: { ...v.user } }));
const users = mockUsers.map((u) => ({ ...u }));
const categories = mockCategories.map((c) => ({ ...c }));

const delay = (value, ms = 350) =>
  new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), ms));
const fail = (message, status = 400) =>
  new Promise((_, reject) => setTimeout(() => reject(new ApiError(message, status)), 350));

function paginate(list, page = 1, limit = 10) {
  const total = list.length;
  const start = (page - 1) * limit;
  return {
    data: list.slice(start, start + limit),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

const includes = (text, q) => String(text ?? '').toLowerCase().includes(q.toLowerCase());

// ---------- Auth ----------
export async function login({ email, password }) {
  if (USE_MOCK) {
    if (!email || (password || '').length < 8) return fail('Email atau password salah', 401);
    return delay({ user: mockAdmin, accessToken: 'mock-access', refreshToken: 'mock-refresh' });
  }
  const data = await request('/auth/login', { method: 'POST', body: { email, password }, auth: false });
  if (data.user.role !== 'admin') {
    throw new ApiError('Akun ini bukan admin. Gunakan akun dengan peran admin.', 403);
  }
  return data;
}

export async function logout() {
  if (USE_MOCK) return null;
  try {
    return await request('/auth/logout', { method: 'POST' });
  } catch {
    return null; // tetap keluar dari sisi klien
  }
}

// ---------- Statistik ----------
export async function getStats() {
  if (USE_MOCK) {
    const usersByRole = {};
    users.forEach((u) => (usersByRole[u.role] = (usersByRole[u.role] || 0) + 1));
    const vendorsByStatus = {};
    vendors.forEach(
      (v) => (vendorsByStatus[v.verificationStatus] = (vendorsByStatus[v.verificationStatus] || 0) + 1)
    );
    return delay({ usersByRole, vendorsByStatus });
  }
  return request('/admin/stats');
}

// ---------- Vendor ----------
export async function listVendors({ page = 1, limit = 10, status, search } = {}) {
  if (USE_MOCK) {
    let list = vendors;
    if (status) list = list.filter((v) => v.verificationStatus === status);
    if (search) {
      list = list.filter(
        (v) =>
          includes(v.storeName, search) ||
          includes(v.city, search) ||
          includes(v.user?.email, search)
      );
    }
    return delay(paginate(list, page, limit));
  }
  return request('/admin/vendors', { params: { page, limit, status, search } });
}

export async function getVendor(id) {
  if (USE_MOCK) {
    const v = vendors.find((x) => x.id === id);
    return v ? delay(v) : fail('Mitra tidak ditemukan', 404);
  }
  return request(`/admin/vendors/${id}`);
}

export async function verifyVendor(id, { status, rejectionReason }) {
  if (USE_MOCK) {
    const v = vendors.find((x) => x.id === id);
    if (!v) return fail('Mitra tidak ditemukan', 404);
    if (v.verificationStatus === status) return fail(`Mitra sudah berstatus ${status}`, 409);
    if (status === 'rejected' && !rejectionReason?.trim()) {
      return fail('Alasan penolakan harus berupa teks');
    }
    v.verificationStatus = status;
    v.rejectionReason = status === 'rejected' ? rejectionReason : null;
    v.verifiedAt = new Date().toISOString();
    v.verifiedById = session.get()?.user?.id ?? 'u-admin';
    return delay(v);
  }
  const body = status === 'rejected' ? { status, rejectionReason } : { status };
  return request(`/admin/vendors/${id}/verify`, { method: 'PATCH', body });
}

export async function setVendorWo(id, isWo) {
  if (USE_MOCK) {
    const v = vendors.find((x) => x.id === id);
    if (!v) return fail('Mitra tidak ditemukan', 404);
    v.isWo = isWo;
    return delay({ id: v.id, storeName: v.storeName, isWo });
  }
  return request(`/admin/vendors/${id}/wo`, { method: 'PATCH', body: { isWo } });
}

// ---------- User ----------
export async function listUsers({ page = 1, limit = 10, role, search } = {}) {
  if (USE_MOCK) {
    let list = users;
    if (role) list = list.filter((u) => u.role === role);
    if (search) list = list.filter((u) => includes(u.name, search) || includes(u.email, search));
    return delay(paginate(list, page, limit));
  }
  return request('/admin/users', { params: { page, limit, role, search } });
}

export async function setUserActive(id, isActive) {
  if (USE_MOCK) {
    const u = users.find((x) => x.id === id);
    if (!u) return fail('Pengguna tidak ditemukan', 404);
    u.isActive = isActive;
    return delay(u);
  }
  return request(`/admin/users/${id}/active`, { method: 'PATCH', body: { isActive } });
}

// ---------- Kategori layanan ----------
export async function listCategories() {
  if (USE_MOCK) return delay([...categories].sort((a, b) => a.sortOrder - b.sortOrder));
  const data = await request('/service-categories');
  return Array.isArray(data) ? data : data?.data ?? [];
}

export async function createCategory(dto) {
  if (USE_MOCK) {
    if (categories.some((c) => c.name.toLowerCase() === dto.name.toLowerCase())) {
      return fail('Nama kategori sudah digunakan', 409);
    }
    const item = {
      id: `c-${Date.now()}`,
      name: dto.name,
      icon: dto.icon || null,
      sortOrder: dto.sortOrder ?? categories.length + 1,
    };
    categories.push(item);
    return delay(item);
  }
  return request('/service-categories', { method: 'POST', body: dto });
}

export async function updateCategory(id, dto) {
  if (USE_MOCK) {
    const item = categories.find((c) => c.id === id);
    if (!item) return fail('Kategori tidak ditemukan', 404);
    Object.assign(item, dto);
    return delay(item);
  }
  return request(`/service-categories/${id}`, { method: 'PATCH', body: dto });
}

export async function deleteCategory(id) {
  if (USE_MOCK) {
    const i = categories.findIndex((c) => c.id === id);
    if (i === -1) return fail('Kategori tidak ditemukan', 404);
    categories.splice(i, 1);
    return delay(null);
  }
  return request(`/service-categories/${id}`, { method: 'DELETE' });
}

// ---------- Profil admin ----------
const profile = {
  ...mockAdmin,
  phone: '081234567890',
  nickname: 'Admin',
  avatarUrl: null,
  birthDate: null,
  gender: null,
  city: 'Tegal',
  province: 'Jawa Tengah',
};
let mockPassword = 'password123';

export async function getProfile() {
  if (USE_MOCK) return delay(profile);
  return request('/users/me');
}

// Backend memakai forbidNonWhitelisted: kirim hanya field yang ada di UpdateUserDto, dan hanya yang terisi.
export async function updateProfile(values) {
  const allowed = ['name', 'nickname', 'phone', 'birthDate', 'gender', 'city', 'province'];
  const dto = {};
  allowed.forEach((k) => {
    if (values[k] !== undefined && values[k] !== null && String(values[k]).trim() !== '') {
      dto[k] = String(values[k]).trim();
    }
  });
  if (USE_MOCK) {
    Object.assign(profile, dto);
    return delay(profile);
  }
  return request('/users/me', { method: 'PATCH', body: dto });
}

export async function uploadAvatar(file) {
  if (USE_MOCK) {
    profile.avatarUrl = URL.createObjectURL(file);
    return delay(profile, 500);
  }
  const form = new FormData();
  form.append('file', file);
  return request('/users/me/avatar', { method: 'POST', body: form });
}

export async function changePassword({ oldPassword, newPassword, confirmPassword }) {
  if (USE_MOCK) {
    if (oldPassword !== mockPassword && oldPassword !== 'password123') {
      return fail('Password lama tidak sesuai');
    }
    if (newPassword !== confirmPassword) {
      return fail('Konfirmasi password tidak sama dengan password baru');
    }
    mockPassword = newPassword;
    return delay(null);
  }
  return request('/users/me/password', {
    method: 'PATCH',
    body: { oldPassword, newPassword, confirmPassword },
  });
}

// ---------- Lupa / reset password (publik) ----------
export async function forgotPassword(email) {
  if (USE_MOCK) {
    return delay({ message: 'Jika email terdaftar, instruksi reset password telah dikirim' });
  }
  return request('/auth/forgot-password', { method: 'POST', body: { email }, auth: false });
}

export async function resetPassword({ token, newPassword, confirmPassword }) {
  if (USE_MOCK) {
    if (newPassword !== confirmPassword) {
      return fail('Konfirmasi password tidak sama dengan password baru');
    }
    if (!token) return fail('Token tidak valid atau sudah kedaluwarsa');
    return delay({ message: 'Password berhasil diubah. Silakan login kembali' });
  }
  return request('/auth/reset-password', {
    method: 'POST',
    body: { token, newPassword, confirmPassword },
    auth: false,
  });
}

// ---------- Notifikasi ----------
const notifications = [
  {
    id: 'n-1',
    type: 'system',
    title: 'Selamat datang di panel admin',
    body: 'Notifikasi untuk admin akan tampil di sini.',
    data: null,
    isRead: false,
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  },
];

export async function listNotifications({ page = 1, limit = 10 } = {}) {
  if (USE_MOCK) return delay(paginate(notifications, page, limit));
  return request('/notifications', { params: { page, limit } });
}

export async function getUnreadCount() {
  if (USE_MOCK) return delay({ count: notifications.filter((n) => !n.isRead).length }, 150);
  return request('/notifications/unread-count');
}

export async function markNotificationRead(id) {
  if (USE_MOCK) {
    const n = notifications.find((x) => x.id === id);
    if (n) n.isRead = true;
    return delay(null, 100);
  }
  return request(`/notifications/${id}/read`, { method: 'PATCH' });
}

export async function markAllNotificationsRead() {
  if (USE_MOCK) {
    notifications.forEach((n) => (n.isRead = true));
    return delay(null, 100);
  }
  return request('/notifications/read-all', { method: 'PATCH' });
}

// ---------- Moderasi & Audit ----------
const emptyPage = () => delay(paginate([]));
const get = (path, params) => (USE_MOCK ? emptyPage() : request(path, { params }));

export const listDeals = (p) => get('/admin/deals', p);
export const getDeal = (id) => get(`/admin/deals/${id}`);
export const listReviews = (p) => get('/admin/reviews', p);
export const listAuditLogs = (p) => get('/admin/audit-logs', p);
export const getVendorCatalog = (id) => get(`/admin/vendors/${id}/catalog`);
export const deleteReview = (id, reason) =>
  USE_MOCK ? delay(null) : request(`/admin/reviews/${id}`, { method: 'DELETE', params: { reason } });
export async function getTrends(months = 6) {
  if (USE_MOCK) {
    const now = new Date();
    return delay(
      Array.from({ length: months }, (_, i) => {
        const d = new Date(now.getFullYear(), now.getMonth() - (months - 1 - i), 1);
        return {
          month: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
          newUsers: 4 + ((i * 3) % 7),
          newVendors: 1 + ((i * 2) % 4),
          vendorsApproved: 1 + (i % 3),
          deals: 2 + ((i * 5) % 9),
          dealsConfirmed: 1 + ((i * 3) % 6),
          confirmedValue: (1 + ((i * 3) % 6)) * 12000000,
          reviews: i % 4,
          averageRating: 4.5,
        };
      })
    );
  }
  return request('/admin/stats/trends', { params: { months } });
}