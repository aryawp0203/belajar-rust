fn main() {
    let mut mahasiswa = vec!["Andi", "Budi", "Citra"];

    mahasiswa.push("Dewi");
    mahasiswa.push("Eko");

    for nama in mahasiswa {
        println!("{}", nama);
    }
}

/*
 * Program ini menampilkan nama-nama mahasiswa
 * Output:
 * Andi
 * Budi
 * Citra
 * Dewi
 * Eko
 */
