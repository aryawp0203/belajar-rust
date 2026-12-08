fn ubah_nama(nama: &mut String) {
    nama.push_str(" Santoso");
}

fn main() {
    let mut nama = String::from("Budi");

    ubah_nama(&mut nama);

    println!("{}", nama);
}

/*
 * Output:
 * Budi Santoso
 */