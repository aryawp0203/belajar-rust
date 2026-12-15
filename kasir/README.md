# Kiosku POS

Aplikasi kasir desktop untuk toko kecil, dibuat dengan Tauri v2, React, dan TypeScript. Kiosku menyediakan manajemen produk dan stok, transaksi tunai, serta riwayat transaksi yang disimpan lokal.

## Preview

### Transaksi

![Halaman transaksi dengan katalog produk, keranjang, total, pembayaran, dan kembalian](preview/pv-transaksi.png)

### Produk

![Daftar produk dan status stok](preview/pv-produk.png)

![Form tambah produk](preview/pv-produk-add.png)

![Form ubah produk](preview/pv-produk-edit.png)

### Riwayat transaksi

![Daftar riwayat transaksi](preview/pv-riwayat.png)

![Detail transaksi](preview/pv-riwayat-detail.png)

## Menjalankan aplikasi

Jalankan dari direktori proyek `kasir`:

```sh
npm install
npm run tauri dev
```

Untuk membuat build desktop:

```sh
npm run tauri build
```

## Recommended IDE Setup

- [VS Code](https://code.visualstudio.com/) + [Tauri](https://marketplace.visualstudio.com/items?itemName=tauri-apps.tauri-vscode) + [rust-analyzer](https://marketplace.visualstudio.com/items?itemName=rust-lang.rust-analyzer)
