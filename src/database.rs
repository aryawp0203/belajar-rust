use sqlx::{PgPool, postgres::PgPoolOptions};

use crate::models::mahasiswa::{Mahasiswa, MahasiswaInput};

#[derive(Clone)]
pub struct AppState {
    pub pool: PgPool,
}

pub async fn connect(database_url: &str) -> Result<PgPool, sqlx::Error> {
    PgPoolOptions::new()
        .max_connections(10)
        .connect(database_url)
        .await
}

pub async fn list(pool: &PgPool, search: &str) -> Result<Vec<Mahasiswa>, sqlx::Error> {
    let pattern = format!("%{search}%");
    sqlx::query_as::<_, Mahasiswa>(
        "SELECT id, nim, nama_mahasiswa, program_studi, jurusan FROM mahasiswa
         WHERE $1 = '' OR nim ILIKE $2 OR nama_mahasiswa ILIKE $2 ORDER BY id DESC",
    )
    .bind(search)
    .bind(pattern)
    .fetch_all(pool)
    .await
}

pub async fn find(pool: &PgPool, id: i64) -> Result<Option<Mahasiswa>, sqlx::Error> {
    sqlx::query_as::<_, Mahasiswa>(
        "SELECT id, nim, nama_mahasiswa, program_studi, jurusan FROM mahasiswa WHERE id = $1",
    )
    .bind(id)
    .fetch_optional(pool)
    .await
}

pub async fn insert(pool: &PgPool, input: &MahasiswaInput) -> Result<(), sqlx::Error> {
    sqlx::query("INSERT INTO mahasiswa (nim, nama_mahasiswa, program_studi, jurusan) VALUES ($1, $2, $3, $4)")
        .bind(&input.nim)
        .bind(&input.nama_mahasiswa)
        .bind(&input.program_studi)
        .bind(&input.jurusan)
        .execute(pool)
        .await?;
    Ok(())
}

pub async fn update(pool: &PgPool, id: i64, input: &MahasiswaInput) -> Result<u64, sqlx::Error> {
    let result = sqlx::query(
        "UPDATE mahasiswa SET nim = $1, nama_mahasiswa = $2, program_studi = $3, jurusan = $4 WHERE id = $5",
    )
    .bind(&input.nim)
    .bind(&input.nama_mahasiswa)
    .bind(&input.program_studi)
    .bind(&input.jurusan)
    .bind(id)
    .execute(pool)
    .await?;
    Ok(result.rows_affected())
}

pub async fn delete(pool: &PgPool, id: i64) -> Result<u64, sqlx::Error> {
    let result = sqlx::query("DELETE FROM mahasiswa WHERE id = $1")
        .bind(id)
        .execute(pool)
        .await?;
    Ok(result.rows_affected())
}
