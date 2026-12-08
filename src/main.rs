fn main() {
    let mut angka = vec![10, 20, 30];

    angka.push(40);
    angka.push(50);

    for nilai in angka {
        println!("{}", nilai);
    }
}

/*
10
20
30
40
50
*/