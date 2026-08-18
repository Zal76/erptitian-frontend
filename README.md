# Titian ERP — Frontend

Frontend Sistem ERP Titian. Vue 3 + Vite + Tailwind 4 + Pinia, arsitektur modular.

## Setup

```bash
npm install
npm run dev                  # http://localhost:5173, proxy /api → backend :8000
```

Backend harus jalan di `127.0.0.1:8000` — lihat https://github.com/erptitian/backend.

Login awal: `admin@titian.test` / `password`.

## Docs

- [Panduan Arsitektur Modular](docs/MODULAR_GUIDE.md) — struktur folder, cara bikin module baru, routing, privilege, komponen UI.
- Kontrak API: [FRONTEND_INTEGRATION.md](https://github.com/erptitian/backend/blob/main/docs/FRONTEND_INTEGRATION.md) di repo backend.

## Build

```bash
npm run build
```
