# Memulai Web Server dengan Rust dan Axum

*14 Desember 2026 · 5 menit baca · Rust*

Rust dapat digunakan untuk membangun layanan web yang cepat dan aman. Axum menyediakan routing yang ringkas dan terintegrasi dengan Tokio.

## Membuat router

Buat router dan pasang handler untuk halaman utama:

```rust
use axum::{routing::get, Router};

async fn home() -> &'static str {
    "Halo dari Axum!"
}

let app = Router::new().route("/", get(home));
```

## Menjalankan server

Bind listener ke alamat lokal, lalu serahkan aplikasi ke Axum:

```rust
let listener = tokio::net::TcpListener::bind("127.0.0.1:3000")
    .await
    .expect("gagal membuka port");
axum::serve(listener, app).await.expect("server berhenti");
```

Jalankan project dengan `cargo run`, lalu buka `http://127.0.0.1:3000` di browser.

## Langkah berikutnya

Tambahkan routing, validasi input, dan penanganan error sesuai kebutuhan aplikasi.

