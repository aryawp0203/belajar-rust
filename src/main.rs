use std::io::{self, Write};

fn main() {
    let mut nama = String::new();

    print!("Masukkan nama mahasiswa: ");
    io::stdout().flush().expect("Gagal menampilkan prompt");

    io::stdin()
        .read_line(&mut nama)
        .expect("Gagal membaca nama");

    let mut input_nilai = String::new();

    print!("Masukkan nilai (0-100): ");
    io::stdout().flush().expect("Gagal menampilkan prompt");

    io::stdin()
        .read_line(&mut input_nilai)
        .expect("Gagal membaca nilai");

    let nilai: u32 = match input_nilai.trim().parse() {
        Ok(angka) if angka <= 100 => angka,
        _ => {
            println!("Nilai harus berupa angka 0-100.");
            return;
        }
    };

    let status = if nilai >= 75 {
        "LULUS"
    } else {
        "TIDAK LULUS"
    };

    println!("\n===== HASIL PENILAIAN =====");
    println!("Nama Mahasiswa: {}", nama.trim());
    println!("Nilai: {}", nilai);
    println!("Status: {}", status);
}

/*
 * Terminal:
 * Masukkan nama mahasiswa: Budi
 * Masukkan nilai (0-100): 85
 *
 * ===== HASIL PENILAIAN =====
 * Nama   : Budi
 * Nilai  : 85
 * Status : LULUS
*/

/*
Pada aplikasi tersebut kita sudah menggunakan:
Konsep	        Implementasi
Variabel	    let
Mutable	        let mut
String	        String::new()
Input	        io::stdin()
Output	        println!()
Percabangan	    if else
Validasi	    match
Tipe data	    u32
Return	        return

Ini merupakan latihan awal yang bagus untuk memahami cara Rust membangun aplikasi CLI.
*/

/*
Perintah Cargo yang Wajib Diketahui
Cargo adalah alat yang sangat penting dalam pengembangan Rust. Cargo menangani pembuatan proyek, kompilasi, pengujian, dan dependency. 

Berikut beberapa perintah yang perlu dihafalkan:
Perintah	            Fungsi
cargo new nama-proyek	Membuat proyek
cargo run	            Menjalankan proyek
cargo build	            Mengompilasi proyek
cargo check	            Memeriksa kode
cargo test	            Menjalankan pengujian
cargo fmt	            Merapikan format kode
cargo clippy	        Memberikan saran perbaikan kode
cargo update	        Memperbarui dependency berdasarkan konfigurasi
cargo build --release	Build untuk konfigurasi release
*/