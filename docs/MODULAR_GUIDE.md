# Panduan Arsitektur Modular — Frontend Titian ERP

Panduan standar bagi tim developer dalam mengembangkan frontend Titian ERP (Vue 3 + Vite + Tailwind 4 + Pinia).

## 1. Konsep Dasar

Fitur dipecah per **module** di `src/modules/`. Infrastruktur bersama ada di `src/core/`. View di module hanya mengurus UI + panggil API; auth, routing, dan guard privilege sudah ditangani core.

### Struktur Folder

```text
src/
├── core/                    <-- Infrastruktur bersama, jarang disentuh
│   ├── router.js            <-- Semua route + guard auth & privilege
│   ├── auth.js              <-- Pinia store: token, user, role, privileges
│   ├── axios.js             <-- Instance axios: auto Bearer token, handle 401/403
│   ├── DashboardLayout.vue  <-- Sidebar + menu (difilter privilege)
│   └── toast.js             <-- Notifikasi ringan
├── components/ui/           <-- Komponen UI reusable (Button, Card, Input, Dialog, ...)
├── lib/utils.js             <-- Helper cn() untuk class merge
└── modules/                 <-- SATU FOLDER = SATU MODULE
    ├── auth/LoginView.vue
    ├── dashboard/DashboardView.vue
    ├── users/UsersView.vue
    └── roles/RolesView.vue
```

## 2. Membuat Module Baru

Contoh: module **Frontdesk** dengan halaman daftar pelanggan.

**Langkah 1 — bikin view** (`src/modules/frontdesk/PelangganView.vue`). Pola standar: lihat `src/modules/users/UsersView.vue` (tabel + dialog form CRUD) — copy lalu sesuaikan.

**Langkah 2 — daftarkan route** di `src/core/router.js`, sebagai child `DashboardLayout`:

```javascript
{
  path: 'frontdesk/pelanggan',
  name: 'pelanggan',
  component: () => import('@/modules/frontdesk/PelangganView.vue'),
  meta: { privilege: 'frontdesk-view' },
},
```

`meta.privilege` = user tanpa privilege itu otomatis di-redirect ke `/`. Route publik (tanpa login) pakai `meta: { public: true }` di level atas, bukan child layout.

**Langkah 3 — tambah menu sidebar** di `src/core/DashboardLayout.vue`, array `items`:

```javascript
{ to: '/frontdesk/pelanggan', label: 'Pelanggan', icon: Contact, privilege: 'frontdesk-view' },
```

Icon dari `lucide-vue-next`. `privilege: null` = menu selalu tampil.

**Langkah 4 —** pastikan privilege `frontdesk-*` sudah di-seed di backend (`CoreSeeder::PRIVILEGES`) — lihat docs backend `MODULAR_GUIDE.md`.

Selesai. Tidak ada registrasi lain.

## 3. Panggil API

Selalu lewat instance `@/core/axios` — jangan bikin instance axios sendiri:

```javascript
import api from '@/core/axios'

const items = (await api.get('/frontdesk/pelanggan')).data.data
await api.post('/frontdesk/pelanggan', { nama: 'PT ABC' })
```

Yang sudah otomatis:
- Header `Authorization: Bearer` dari localStorage.
- **401** → state auth dibersihkan, redirect `/login`.
- **403** → toast "Akses ditolak" muncul sendiri.

Sisanya (422 validasi) tangani di view:

```javascript
catch (e) {
  toast(e.response?.data?.message || Object.values(e.response?.data?.errors || {})[0]?.[0] || 'Gagal', 'error')
}
```

Kontrak lengkap endpoint: lihat `docs/FRONTEND_INTEGRATION.md` di repo backend.

## 4. Privilege di Komponen

Sembunyikan tombol/elemen sesuai hak akses:

```vue
<script setup>
import { useAuthStore } from '@/core/auth'
const auth = useAuthStore()
</script>

<template>
  <Button v-if="auth.hasPrivilege('frontdesk-create')" @click="openNew">Pelanggan Baru</Button>
</template>
```

Route & menu sudah dijaga guard — `hasPrivilege` di komponen hanya untuk aksi di dalam halaman (tombol tambah/edit/hapus/approve/cetak).

## 5. Komponen UI & Konvensi

| Komponen | Pakai untuk |
|---|---|
| `Button` | Varian: default, `outline`, `ghost`; size `icon` untuk tombol aksi tabel |
| `Card` | Wrapper konten/tabel |
| `Input`, `Label` | Form field |
| `Dialog` | Modal form CRUD (`v-model:open` + `:title`) |
| `Badge` | Status/counter kecil |
| `toast(pesan, 'success'|'error'|'info')` | Feedback aksi, dari `@/core/toast` |

Konvensi:
- Styling pakai utility Tailwind + design token di `src/style.css` (`bg-card`, `text-muted-foreground`, `border-border`, dst.) — jangan hardcode warna hex di komponen.
- Import selalu pakai alias `@/` (= `src/`).
- Bahasa UI: Indonesia.
- State lokal view cukup `ref`/`reactive`; Pinia store hanya untuk state lintas halaman (contoh saat ini cuma `auth`).

## 6. Jalankan & Build

```bash
npm run dev      # dev server :5173, proxy /api → backend :8000
npm run build    # verifikasi build produksi sebelum push
```
