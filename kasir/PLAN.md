# Rencana POS Kasir Lokal

## Ringkasan

`AGENTS.md` sudah tersedia dengan stack proyek dan perintah dev/build. Implementasikan tiga layar: **Produk**, **Transaksi**, dan **Riwayat**. Data tersimpan lokal di SQLite; harga dan pembayaran memakai Rupiah tanpa pecahan.

## Perubahan Utama

- **Database:** Aktifkan SQLite pada `tauri-plugin-sql`, daftarkan migrasi versi awal, dan tambahkan izin SQL yang dibutuhkan. Buat tabel produk, transaksi, dan item transaksi. Item menyimpan snapshot nama dan harga saat dijual agar riwayat tetap benar setelah produk diubah atau diarsipkan.
- **Produk:** Sediakan tambah, ubah, arsip, dan daftar produk. Produk berisi nama, harga Rupiah, stok, serta status aktif. Produk terarsip tidak muncul saat transaksi.
- **Transaksi:** Sediakan pencarian nama produk aktif, keranjang dengan jumlah barang, subtotal, dan total. Input pembayaran tunai menampilkan kembalian; pembayaran kurang dari total ditolak. Setelah transaksi berhasil, kosongkan keranjang.
- **Checkout atomik:** Baca dan kelola produk melalui API frontend plugin SQL. Gunakan satu command Tauri Rust, `finalize_transaction`, untuk memvalidasi stok dan pembayaran, menyimpan transaksi beserta item, serta mengurangi stok dalam satu transaksi SQLite. Command menerima daftar ID produk dan jumlah serta nilai pembayaran; harga dan nama diambil ulang dari database agar nilai transaksi tidak bergantung pada data keranjang yang sudah usang.
- **Riwayat:** Tampilkan transaksi terbaru lebih dulu, dengan tanggal, total, pembayaran, dan kembalian. Detail menampilkan snapshot item, jumlah, dan harga saat transaksi.
- **Format:** Gunakan formatter `Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" })` untuk seluruh nilai uang.

Plugin SQL menyediakan API frontend untuk koneksi, baca, dan eksekusi, serta mendukung migrasi dan izin kapabilitas Tauri; checkout memakai command agar perubahan stok dan catatan penjualan bersifat atomik. [Dokumentasi plugin SQL Tauri v2](https://v2.tauri.app/plugin/sql/)

## Antarmuka dan Verifikasi

- Tipe frontend: `Product`, `CartItem`, `Transaction`, dan `TransactionItem`; command `finalize_transaction` mengembalikan ringkasan transaksi tersimpan, termasuk total dan kembalian.
- Verifikasi produk: tambah/ubah produk, arsip produk terjual, validasi nama dan nilai, serta pencarian produk aktif.
- Verifikasi transaksi: hitung total/subtotal, pembayaran kurang, kembalian, stok tidak cukup, checkout sukses, dan dua checkout bersamaan untuk stok terbatas.
- Verifikasi riwayat: data tetap tersedia setelah aplikasi dibuka ulang dan detail tetap memakai nama/harga saat transaksi, meski data produk berubah.
- Jalankan pemeriksaan build frontend dan build Tauri setelah implementasi.

## Asumsi

- v1 hanya mendukung pembayaran tunai; tidak mencakup pajak, diskon, retur, login, atau sinkronisasi jaringan.
- Produk yang pernah terjual diarsipkan, tidak dihapus permanen.
- Checkout ditolak jika stok tidak cukup; stok hanya berkurang saat transaksi berhasil.
- Nama wajib diisi, harga bilangan Rupiah positif, dan stok bilangan bulat tidak negatif. Riwayat ditampilkan dalam waktu lokal perangkat.
