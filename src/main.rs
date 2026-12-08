fn tampilkan_nama(nama: &String) {
    println!("Nama: {}", nama);
}

fn main() {
    let nama = String::from("Budi");

    tampilkan_nama(&nama);

    println!("Data asli: {}", nama);
}