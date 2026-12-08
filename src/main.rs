fn main() {
    let nama1 = String::from("Belajar Rust");

    let nama2 = nama1;

    println!("{}", nama2); // benar
    // println!("{}", nama1); // salah
    /*
     * Karena nama1 telah dipindahkan ke nama2, maka nama1 tidak lagi valid.
     * Jika kita mencoba untuk menggunakan nama1, akan terjadi error.
     */
}

/*
Belajar Rust
*/