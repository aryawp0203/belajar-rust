# Personal Portfolio — Arya WP

Landing page portfolio pribadi berbasis Rust, Axum, dan file statis HTML/CSS/JavaScript.

## Preview

![Screenshot preview landing page](public/images/preview.png)

## Menjalankan secara lokal

Pastikan Rust dan Cargo terpasang, kemudian dari folder project jalankan:

```powershell
cargo run
```

Buka [http://127.0.0.1:3000](http://127.0.0.1:3000). Tekan `Ctrl+C` di terminal untuk menghentikan server.

## Halaman

- `/` — landing page personal dengan pilihan tema gelap/terang.
- `/projects/` — daftar project dan repositori publik GitHub dari akun `aryawp0203`.
- `/projects/pos/` dan `/projects/forum-api/` — detail project.
- `/blog/` — daftar artikel.
- `/blog/article.html?post=memulai-rust` dan `?post=markdown-workflow` — artikel Markdown.

## Struktur aset

- `src/main.rs` — server Axum yang menyajikan folder `public`.
- `public/css/style.css` — gaya dan responsive layout.
- `public/js/` — skrip tema, repositori GitHub, dan blog.
- `public/blog/posts/` — sumber artikel Markdown.

Repositori GitHub diambil dari API publik GitHub saat halaman Projects dibuka. Perender Markdown menggunakan Marked dari jsDelivr; kedua fitur tersebut memerlukan koneksi internet.
