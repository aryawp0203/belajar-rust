# TASK: Membuat Website CRUD Data Mahasiswa Menggunakan Rust

Bertindaklah sebagai Senior Rust Backend Developer. Saya ingin membuat aplikasi web sederhana untuk mengelola data mahasiswa menggunakan bahasa pemrograman Rust.

Saya adalah pemula dalam bahasa Rust. Oleh karena itu, buat kode yang terstruktur, mudah dipahami, memiliki komentar seperlunya, dan mengikuti praktik pengembangan aplikasi Rust yang baik.

**PENTING:**
- Jangan hanya memberikan tutorial atau contoh kode.
- Buat dan implementasikan langsung seluruh file yang diperlukan di workspace VS Code yang sedang terbuka.
- Apabila workspace masih kosong, buat project dari awal.
- Apabila sudah terdapat project, periksa struktur dan file yang ada sebelum melakukan perubahan.
- Jangan menghapus file atau konfigurasi yang sudah ada tanpa alasan.
- Pastikan aplikasi dapat dikompilasi dan dijalankan.

---

# 1. INFORMASI PROYEK

Nama aplikasi: `rust-mahasiswa`

Deskripsi:

Aplikasi web sederhana untuk mengelola data mahasiswa dengan fitur CRUD (Create, Read, Update, Delete).

Tujuan:
1. Belajar membuat backend web menggunakan Rust.
2. Belajar menggunakan web framework Axum.
3. Belajar menghubungkan Rust dengan database PostgreSQL.
4. Belajar melakukan operasi CRUD menggunakan SQLx.
5. Belajar membuat tampilan HTML menggunakan Askama.
6. Menerapkan struktur project Rust yang modular.

# 2. TEKNOLOGI YANG DIGUNAKAN

Gunakan teknologi berikut:

| Komponen | Teknologi |
|---|---|
| Bahasa pemrograman | Rust |
| Web framework | Axum |
| Async runtime | Tokio |
| Database | PostgreSQL |
| Database library | SQLx |
| Template engine | Askama |
| Frontend | HTML, CSS, Bootstrap 5 |
| Environment | dotenvy |
| Logging | tracing |
| Version control | Git |

Gunakan versi dependency stabil yang saling kompatibel.

Gunakan Axum versi 0.8 atau versi stabil yang kompatibel. Perhatikan sintaks routing sesuai versi Axum yang digunakan.

Gunakan SQLx dengan pendekatan runtime query (`query` dan `query_as`), sehingga aplikasi tidak membutuhkan proses SQLx offline prepare saat kompilasi.

# 3. DATABASE

Nama database:

`db_mahasiswa`

Nama tabel:

`mahasiswa`

Buat tabel dengan struktur berikut:

| Field | Tipe Data | Constraint |
|---|---|---|
| id | BIGINT | Primary Key, Auto Increment |
| nim | VARCHAR(20) | NOT NULL, UNIQUE |
| nama_mahasiswa | VARCHAR(100) | NOT NULL |
| program_studi | VARCHAR(100) | NOT NULL |
| jurusan | VARCHAR(100) | NOT NULL |

Gunakan PostgreSQL identity untuk membuat ID otomatis.

Contoh SQL:

```sql
CREATE TABLE mahasiswa (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nim VARCHAR(20) NOT NULL UNIQUE,
    nama_mahasiswa VARCHAR(100) NOT NULL,
    program_studi VARCHAR(100) NOT NULL,
    jurusan VARCHAR(100) NOT NULL
);
```

Gunakan SQLx migrations untuk mengelola struktur database.

Buat file `.env.example` dengan konfigurasi:

```env
DATABASE_URL=postgres://postgres:password@localhost:5432/db_mahasiswa
APP_HOST=127.0.0.1
APP_PORT=3000
```

Buat `.env` sebagai file konfigurasi lokal apabila diperlukan. Jangan memasukkan `.env` ke Git.

# 4. FITUR APLIKASI

Implementasikan fitur berikut:

## A. Menampilkan Data Mahasiswa (READ)

URL:

`GET /mahasiswa`

Ketentuan:
- Menampilkan seluruh data mahasiswa dari PostgreSQL.
- Data ditampilkan dalam bentuk tabel HTML.
- Kolom tabel: No, NIM, Nama Mahasiswa, Program Studi, Jurusan, Aksi.
- Urutkan data berdasarkan ID terbaru.
- Tampilkan tombol Detail, Edit, dan Hapus.
- Tampilkan pesan apabila belum ada data mahasiswa.
- Sediakan input pencarian.

## B. Menambahkan Data Mahasiswa (CREATE)

URL:

`GET /mahasiswa/create`

Menampilkan form tambah mahasiswa.

URL:

`POST /mahasiswa`

Menyimpan data mahasiswa baru.

Field form:
- NIM
- Nama Mahasiswa
- Program Studi
- Jurusan

Ketentuan:
- Semua field wajib diisi.
- Lakukan trim pada input untuk menghilangkan spasi di awal dan akhir.
- NIM maksimal 20 karakter.
- Nama mahasiswa maksimal 100 karakter.
- Program studi maksimal 100 karakter.
- Jurusan maksimal 100 karakter.
- NIM tidak boleh duplikat.
- Tampilkan pesan validasi apabila data tidak valid.
- Redirect kembali ke halaman daftar setelah berhasil menyimpan.

## C. Melihat Detail Mahasiswa (READ DETAIL)

URL:

`GET /mahasiswa/{id}`

Ketentuan:
- Menampilkan detail mahasiswa berdasarkan ID.
- Field yang ditampilkan adalah ID, NIM, Nama Mahasiswa, Program Studi, dan Jurusan.
- Apabila ID tidak ditemukan, tampilkan halaman 404.

## D. Mengedit Data Mahasiswa (UPDATE)

URL:

`GET /mahasiswa/{id}/edit`

Menampilkan form edit dengan data mahasiswa yang sudah tersedia.

URL:

`POST /mahasiswa/{id}/update`

Menyimpan perubahan data mahasiswa.

Ketentuan:
- Form otomatis terisi data sebelumnya.
- Semua field dapat diedit kecuali ID.
- NIM harus unik.
- NIM milik mahasiswa yang sedang diedit tetap boleh digunakan.
- Tampilkan pesan validasi apabila data tidak valid.
- Redirect ke halaman daftar setelah berhasil diperbarui.

## E. Menghapus Data Mahasiswa (DELETE)

URL:

`POST /mahasiswa/{id}/delete`

Ketentuan:
- Tampilkan konfirmasi sebelum menghapus data.
- Hapus data berdasarkan ID.
- Redirect kembali ke halaman daftar setelah berhasil.
- Apabila ID tidak ditemukan, tampilkan pesan yang sesuai.

Gunakan metode POST untuk form penghapusan agar dapat digunakan langsung melalui form HTML.

## F. Pencarian Mahasiswa

URL:

`GET /mahasiswa?q=keyword`

Ketentuan:
- Pencarian berdasarkan NIM.
- Pencarian berdasarkan nama mahasiswa.
- Pencarian tidak membedakan huruf besar dan kecil.
- Gunakan PostgreSQL ILIKE.
- Tetap tampilkan hasil pencarian pada tabel daftar mahasiswa.

# 5. DESAIN ANTARMUKA

Gunakan Bootstrap 5 melalui CDN.

Desain aplikasi harus:
- Sederhana dan modern.
- Responsive.
- Mudah digunakan.
- Menggunakan bahasa Indonesia.
- Memiliki navbar dengan nama aplikasi "Student Management System".
- Memiliki halaman utama dengan judul "Data Mahasiswa".

Halaman yang harus dibuat:

### Halaman 1: Daftar Mahasiswa

Komponen:
- Navbar.
- Judul Data Mahasiswa.
- Tombol Tambah Mahasiswa.
- Form pencarian.
- Tabel data mahasiswa.
- Tombol Detail.
- Tombol Edit.
- Tombol Hapus.
- Alert notifikasi berhasil atau gagal.

### Halaman 2: Tambah Mahasiswa

Komponen:
- Form NIM.
- Form Nama Mahasiswa.
- Form Program Studi.
- Form Jurusan.
- Tombol Simpan.
- Tombol Kembali.

### Halaman 3: Detail Mahasiswa

Komponen:
- Informasi ID.
- Informasi NIM.
- Informasi Nama Mahasiswa.
- Informasi Program Studi.
- Informasi Jurusan.
- Tombol Edit.
- Tombol Kembali.

### Halaman 4: Edit Mahasiswa

Komponen:
- Form NIM.
- Form Nama Mahasiswa.
- Form Program Studi.
- Form Jurusan.
- Tombol Update.
- Tombol Batal.

Gunakan satu layout utama yang dapat digunakan oleh seluruh halaman.

# 6. STRUKTUR PROJECT

Gunakan struktur project modular seperti berikut:

```text
rust-mahasiswa/
│
├── Cargo.toml
├── Cargo.lock
├── .env
├── .env.example
├── .gitignore
├── README.md
│
├── migrations/
│   └── 20261214000001_create_mahasiswa.sql
│
├── src/
│   ├── main.rs
│   ├── config.rs
│   ├── database.rs
│   │
│   ├── models/
│   │   ├── mod.rs
│   │   └── mahasiswa.rs
│   │
│   ├── handlers/
│   │   ├── mod.rs
│   │   └── mahasiswa.rs
│   │
│   └── routes/
│       ├── mod.rs
│       └── mahasiswa.rs
│
└── templates/
    ├── layouts/
    │   └── base.html
    │
    └── mahasiswa/
        ├── index.html
        ├── create.html
        ├── detail.html
        └── edit.html
```

Silakan sesuaikan struktur tersebut apabila terdapat alasan teknis yang lebih baik, tetapi pertahankan pemisahan antara model, handler, routes, konfigurasi, dan template.

# 7. IMPLEMENTASI BACKEND

Buat implementasi dengan ketentuan berikut:

### Model

Buat struct `Mahasiswa` dengan field:

```rust
pub struct Mahasiswa {
    pub id: i64,
    pub nim: String,
    pub nama_mahasiswa: String,
    pub program_studi: String,
    pub jurusan: String,
}
```

Gunakan trait SQLx yang diperlukan agar struct dapat digunakan untuk mengambil hasil query database.

Buat struct terpisah untuk menerima data form apabila dibutuhkan.

### Database

Buat koneksi database menggunakan SQLx dan PostgreSQL.

Gunakan connection pool.

Buat fungsi untuk:
- Mengambil seluruh mahasiswa.
- Mencari mahasiswa.
- Mengambil mahasiswa berdasarkan ID.
- Menambahkan mahasiswa.
- Mengubah mahasiswa.
- Menghapus mahasiswa.

Gunakan parameter binding pada seluruh query. Jangan membuat query SQL dengan menggabungkan input pengguna secara langsung.

### Handler

Pisahkan handler berdasarkan fungsinya.

Handler minimal:
- `index`
- `create`
- `store`
- `show`
- `edit`
- `update`
- `delete`

### Routing

Pisahkan konfigurasi route ke dalam modul routes.

Gunakan State Axum untuk mengakses database connection pool.

Pastikan seluruh route dapat diakses sesuai URL yang sudah ditentukan.

### Template

Gunakan Askama untuk menghasilkan HTML.

Gunakan template layout utama agar navbar, CSS, dan struktur HTML tidak perlu ditulis ulang pada setiap halaman.

Pastikan output HTML melakukan escaping terhadap input pengguna.

# 8. VALIDASI DAN ERROR HANDLING

Implementasikan validasi pada sisi server.

Aturan:
1. Semua field wajib diisi.
2. NIM maksimal 20 karakter.
3. Nama maksimal 100 karakter.
4. Program studi maksimal 100 karakter.
5. Jurusan maksimal 100 karakter.
6. NIM tidak boleh duplikat.
7. ID mahasiswa harus tersedia saat detail, edit, update, dan delete.

Penanganan error:
- ID tidak ditemukan: HTTP 404.
- Input tidak valid: tampilkan pesan validasi pada form.
- NIM duplikat: tampilkan pesan "NIM sudah digunakan".
- Database error: tampilkan pesan error yang aman untuk pengguna.
- Catat detail kesalahan melalui tracing.
- Jangan menampilkan informasi sensitif database kepada pengguna.

Gunakan Post/Redirect/Get (PRG) setelah operasi create, update, dan delete.

# 9. KEAMANAN

Terapkan hal berikut:
- Parameterized query SQLx untuk mencegah SQL Injection.
- HTML escaping menggunakan Askama.
- Validasi input di server.
- Jangan menyimpan password atau credential di source code.
- Masukkan `.env` ke `.gitignore`.
- Hindari menampilkan detail error internal kepada pengguna.

Aplikasi versi pertama belum memerlukan login. Berikan catatan pada README bahwa autentikasi dan proteksi CSRF perlu ditambahkan sebelum aplikasi digunakan di lingkungan produksi atau diakses publik.

# 10. PENGUJIAN

Setelah implementasi selesai, lakukan:

1. `cargo fmt --check`
2. `cargo check`
3. `cargo test`
4. `cargo clippy`

Tambahkan unit test untuk fungsi validasi input.

Pastikan setiap fitur CRUD dapat diuji.

Apabila PostgreSQL belum tersedia atau belum berjalan, tetap selesaikan seluruh implementasi kode, jalankan pemeriksaan yang tidak memerlukan database, dan jelaskan cara menjalankan migration setelah PostgreSQL tersedia.

Jangan menyatakan pengujian database berhasil apabila belum benar-benar dijalankan.

# 11. README

Buat dokumentasi README.md dalam bahasa Indonesia yang menjelaskan:

1. Deskripsi aplikasi.
2. Teknologi yang digunakan.
3. Persyaratan instalasi.
4. Cara instalasi Rust.
5. Cara membuat database PostgreSQL.
6. Cara konfigurasi file `.env`.
7. Cara menjalankan migration.
8. Cara menjalankan aplikasi.
9. URL untuk mengakses aplikasi.
10. Daftar endpoint CRUD.
11. Cara menjalankan testing.

Sertakan perintah yang dapat dijalankan melalui Windows PowerShell.

Contoh perintah:

```powershell
cargo check
cargo run
cargo test
cargo fmt
cargo clippy
```

# 12. TAHAPAN PELAKSANAAN OLEH CODEX

Kerjakan tugas secara berurutan:

**Tahap 1: Analisis Workspace**
- Periksa workspace VS Code.
- Pastikan apakah project sudah ada atau belum.
- Periksa instalasi Rust jika memungkinkan.
- Tentukan konfigurasi awal project.

**Tahap 2: Setup Project**
- Buat project Rust.
- Buat Cargo.toml.
- Tambahkan dependency yang diperlukan.
- Buat struktur folder.

**Tahap 3: Database**
- Buat migration.
- Buat koneksi PostgreSQL.
- Buat model Mahasiswa.

**Tahap 4: Backend**
- Buat handler.
- Buat route.
- Implementasikan seluruh fungsi CRUD.
- Implementasikan pencarian dan validasi.

**Tahap 5: Frontend**
- Buat layout utama.
- Buat halaman daftar.
- Buat halaman tambah.
- Buat halaman detail.
- Buat halaman edit.

**Tahap 6: Testing**
- Jalankan cargo fmt.
- Jalankan cargo check.
- Jalankan cargo test.
- Jalankan cargo clippy.
- Perbaiki error yang ditemukan.

**Tahap 7: Dokumentasi**
- Buat README.md.
- Dokumentasikan instalasi dan penggunaan aplikasi.

# 13. OUTPUT YANG DIHARAPKAN

Pada akhir pekerjaan, saya mengharapkan:

1. Seluruh file project telah dibuat langsung di workspace.
2. Aplikasi memiliki fitur CRUD lengkap.
3. Aplikasi dapat terhubung dengan PostgreSQL.
4. Aplikasi memiliki tampilan Bootstrap 5.
5. Aplikasi dapat dijalankan melalui browser.
6. Terdapat README.md berbahasa Indonesia.
7. Kode mudah dipahami oleh pemula Rust.

URL aplikasi:

`http://127.0.0.1:3000/mahasiswa`

Jadikan `/` sebagai redirect ke `/mahasiswa`.

**INSTRUKSI TERAKHIR:**

Mulai kerjakan implementasi sekarang. Jangan berhenti hanya pada tahap perencanaan. Buat seluruh kode dan file yang diperlukan, jalankan pemeriksaan, perbaiki kesalahan yang ditemukan, dan berikan ringkasan hasil implementasi beserta perintah untuk menjalankan aplikasi.

Apabila ada keputusan teknis yang belum ditentukan, gunakan pilihan yang paling sederhana, stabil, dan mudah dipelajari oleh pemula Rust.