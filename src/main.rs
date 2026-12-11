fn main() {
    let panjang: f64 = 8.0;
    let lebar: f64 = 5.0;
    let luas = hitung_luas(panjang, lebar);

    println!("Luas persegi panjang: {}", luas);
}

fn hitung_luas(panjang: f64, lebar: f64) -> f64 {
    panjang * lebar
}

/*
 * Program ini menghitung luas persegi panjang
 * Output:
 * Luas persegi panjang: 40
 */