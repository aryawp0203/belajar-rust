# Panduan Proyek

## Stack

- Tauri v2 untuk aplikasi desktop; backend memakai Rust (edition 2024).
- React 19 dan TypeScript 6 untuk antarmuka.
- Vite 8 sebagai server pengembangan dan bundler.
- SQLite lokal memakai `tauri-plugin-sql`; checkout dijalankan melalui command Rust dengan transaksi SQLite atomik.
- Format harga dan nilai transaksi menggunakan Rupiah (IDR).

## Perintah

Jalankan dari direktori `kasir`.

- `npm install` — memasang dependensi frontend.
- `npm run dev` — menjalankan Vite untuk pengembangan antarmuka saja.
- `npm run tauri dev` — menjalankan aplikasi desktop Tauri dalam mode pengembangan.
- `npm run build` — memeriksa TypeScript dan membangun frontend.
- `npm run tauri build` — membangun aplikasi desktop Tauri.

Perintah Tauri membutuhkan toolchain Rust dan dependensi sistem yang diperlukan oleh Tauri di platform target.
