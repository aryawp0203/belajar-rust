use serde::Deserialize;
use sqlx::FromRow;

#[derive(Debug, Clone, FromRow)]
pub struct Mahasiswa {
    pub id: i64,
    pub nim: String,
    pub nama_mahasiswa: String,
    pub program_studi: String,
    pub jurusan: String,
}

#[derive(Debug, Clone, Deserialize)]
pub struct MahasiswaInput {
    pub nim: String,
    pub nama_mahasiswa: String,
    pub program_studi: String,
    pub jurusan: String,
}

impl MahasiswaInput {
    /// Membersihkan spasi tepi dan memeriksa semua batas input.
    pub fn validate(mut self) -> Result<Self, String> {
        self.nim = self.nim.trim().to_owned();
        self.nama_mahasiswa = self.nama_mahasiswa.trim().to_owned();
        self.program_studi = self.program_studi.trim().to_owned();
        self.jurusan = self.jurusan.trim().to_owned();

        for (label, value, max) in [
            ("NIM", &self.nim, 20),
            ("Nama mahasiswa", &self.nama_mahasiswa, 100),
            ("Program studi", &self.program_studi, 100),
            ("Jurusan", &self.jurusan, 100),
        ] {
            if value.is_empty() {
                return Err(format!("{label} wajib diisi."));
            }
            if value.chars().count() > max {
                return Err(format!("{label} maksimal {max} karakter."));
            }
        }
        Ok(self)
    }
}

#[cfg(test)]
mod tests {
    use super::MahasiswaInput;

    fn input(nim: &str) -> MahasiswaInput {
        MahasiswaInput {
            nim: nim.into(),
            nama_mahasiswa: "Nama Mahasiswa".into(),
            program_studi: "Informatika".into(),
            jurusan: "Teknik".into(),
        }
    }

    #[test]
    fn trims_and_accepts_valid_input() {
        let valid = input("  12345  ").validate().unwrap();
        assert_eq!(valid.nim, "12345");
    }

    #[test]
    fn rejects_empty_input() {
        assert!(input("  ").validate().unwrap_err().contains("wajib diisi"));
    }

    #[test]
    fn rejects_values_over_their_limit() {
        assert!(
            input(&"1".repeat(21))
                .validate()
                .unwrap_err()
                .contains("maksimal 20")
        );
    }
}
