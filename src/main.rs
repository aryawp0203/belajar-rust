fn main() {
    let mut angka = 1;

    loop {
        println!("Angka: {}", angka);
        
        angka += 1;

        if angka > 5 {
            break;
        }
    }
}

/*
Angka: 1
Angka: 2
Angka: 3
Angka: 4
Angka: 5
*/
