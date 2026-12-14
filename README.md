# rust-mahasiswa

Aplikasi web CRUD sederhana untuk mengelola data mahasiswa menggunakan Rust, Axum, PostgreSQL, SQLx, Askama, dan Bootstrap 5.

## Tampilan Aplikasi

[![Preview aplikasi](preview.png)](preview.png)

### Tambah Mahasiswa

[![Form tambah mahasiswa](add.png)](add.png)

### Edit Mahasiswa

[![Form edit mahasiswa](edit.png)](edit.png)

### Hapus Mahasiswa

[![Konfirmasi atau tampilan hapus mahasiswa](delete.png)](delete.png)

## Persyaratan

- Rust stable dan Cargo. Instal melalui [rustup.rs](https://rustup.rs/), lalu buka terminal PowerShell baru.
- PostgreSQL berjalan lokal, dengan database `db_mahasiswa`.
- Koneksi internet untuk memuat Bootstrap dari CDN.

Pastikan instalasi Rust tersedia:

```powershell
rustc --version
cargo --version
```

## Membuat database PostgreSQL

Buat database menggunakan `psql`:

```powershell
psql -U postgres -c "CREATE DATABASE db_mahasiswa;"
```

Jika `psql` belum ada di PATH, jalankan perintah tersebut melalui SQL Shell (psql) atau pgAdmin.

## Konfigurasi

Salin contoh konfigurasi ke `.env`, lalu sesuaikan kredensial PostgreSQL lokal:

```powershell
Copy-Item .env.example .env
```

Isi `DATABASE_URL`, `APP_HOST`, dan `APP_PORT` pada `.env`. File `.env` diabaikan Git.

## Menjalankan aplikasi

Saat aplikasi mulai, SQLx menjalankan migration yang belum diterapkan secara otomatis. Migration pertama membuat tabel `mahasiswa`.

```powershell
cargo run
```

Buka <http://127.0.0.1:3000/mahasiswa>. Halaman `/` otomatis mengarahkan ke daftar mahasiswa. Host dan port dapat diubah melalui `.env`.

## Endpoint

| Metode | URL | Fungsi |
|---|---|---|
| GET | `/` | Redirect ke daftar mahasiswa |
| GET | `/mahasiswa` | Daftar dan pencarian NIM/nama |
| GET | `/mahasiswa/create` | Form tambah |
| POST | `/mahasiswa` | Simpan data baru |
| GET | `/mahasiswa/{id}` | Detail mahasiswa |
| GET | `/mahasiswa/{id}/edit` | Form edit |
| POST | `/mahasiswa/{id}/update` | Simpan perubahan |
| POST | `/mahasiswa/{id}/delete` | Hapus data |

## Pemeriksaan dan test

Jalankan dari PowerShell:

```powershell
cargo fmt --check
cargo check
cargo test
cargo clippy
```

Unit test validasi input tidak membutuhkan koneksi database. `cargo check`, `cargo test`, dan `cargo clippy` tetap memerlukan pengambilan dependency saat pertama kali jika belum tersimpan di cache.

## Catatan keamanan

Aplikasi versi awal belum memiliki login dan proteksi CSRF. Tambahkan autentikasi serta proteksi CSRF sebelum aplikasi digunakan di lingkungan produksi atau dapat diakses publik. Jangan gunakan kredensial contoh di lingkungan produksi.
