# Wedding+ Admin

Dashboard web admin untuk Wedding+ (React + Vite). Warna mengikuti desain Figma (krem `#FBF3EE`, rose `#C48884`, cokelat `#765F5D`), heading Playfair Display, teks Poppins.

## Menjalankan

```bash
npm install
npm run dev        # http://localhost:5173
```

Secara bawaan memakai **data dummy** (`VITE_USE_MOCK=true` di `.env`). Login dummy: email apa pun + password minimal 8 karakter.

## Menyambung ke backend

Di `.env`:

```
VITE_USE_MOCK=false
VITE_API_BASE_URL=http://localhost:3000/api/v1
```

Jalankan backend (`npm run migration:run`, `npm run seed`, lalu `npm run start:dev`) dan login dengan akun admin dari seed (`SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`). Di mode production backend, tambahkan origin web ini ke `CORS_ORIGINS`.

## Halaman dan endpoint

| Halaman | Endpoint |
|---|---|
| Login | `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout` |
| Ringkasan (kartu statistik dan grafik tren 6 bulan) | `GET /admin/stats`, `GET /admin/stats/trends`, `GET /admin/vendors?status=pending` |
| Verifikasi Mitra (termasuk penanda WO dan katalog vendor) | `GET /admin/vendors`, `GET /admin/vendors/:id`, `GET /admin/vendors/:id/catalog`, `PATCH /admin/vendors/:id/verify`, `PATCH /admin/vendors/:id/wo` |
| Pengguna | `GET /admin/users`, `PATCH /admin/users/:id/active` |
| Kategori Layanan | `GET/POST /service-categories`, `PATCH/DELETE /service-categories/:id` |
| Transaksi | `GET /admin/deals`, `GET /admin/deals/:id` |
| Ulasan (moderasi) | `GET /admin/reviews`, `DELETE /admin/reviews/:id?reason=...` |
| Audit Log | `GET /admin/audit-logs` |
| Profil Saya | `GET/PATCH /users/me`, `POST /users/me/avatar`, `PATCH /users/me/password` |
| Lupa / Reset Password | `POST /auth/forgot-password`, `POST /auth/reset-password` (route `/forgot-password`, `/reset-password?token=...`) |
| Lonceng notifikasi | `GET /notifications`, `GET /notifications/unread-count`, `PATCH /notifications/read-all`, `PATCH /notifications/:id/read` |