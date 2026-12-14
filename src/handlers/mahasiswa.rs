use askama::Template;
use axum::{
    extract::{Form, Path, Query, State},
    http::StatusCode,
    response::{Html, IntoResponse, Redirect, Response},
};
use serde::Deserialize;
use tracing::error;

use crate::{
    database::{self, AppState},
    models::mahasiswa::{Mahasiswa, MahasiswaInput},
};

#[derive(Template)]
#[template(path = "mahasiswa/index.html")]
struct IndexTemplate<'a> {
    rows: &'a [Mahasiswa],
    q: &'a str,
    notice: &'a str,
}
#[derive(Template)]
#[template(path = "mahasiswa/create.html")]
struct CreateTemplate<'a> {
    error: &'a str,
    form: &'a MahasiswaInput,
}
#[derive(Template)]
#[template(path = "mahasiswa/edit.html")]
struct EditTemplate<'a> {
    error: &'a str,
    mahasiswa: &'a Mahasiswa,
    form: &'a MahasiswaInput,
}
#[derive(Template)]
#[template(path = "mahasiswa/detail.html")]
struct DetailTemplate<'a> {
    mahasiswa: &'a Mahasiswa,
}
#[derive(Template)]
#[template(path = "error.html")]
struct ErrorTemplate<'a> {
    code: u16,
    message: &'a str,
}

#[derive(Deserialize)]
pub struct SearchQuery {
    q: Option<String>,
    status: Option<String>,
}

fn render<T: Template>(template: T) -> Response {
    match template.render() {
        Ok(html) => Html(html).into_response(),
        Err(err) => {
            error!(error = %err, "Gagal merender halaman");
            (
                StatusCode::INTERNAL_SERVER_ERROR,
                "Terjadi kesalahan saat menampilkan halaman.",
            )
                .into_response()
        }
    }
}

fn page_error(status: StatusCode, message: &'static str) -> Response {
    let page = ErrorTemplate {
        code: status.as_u16(),
        message,
    };
    match page.render() {
        Ok(html) => (status, Html(html)).into_response(),
        Err(_) => (status, message).into_response(),
    }
}

fn input_from(mahasiswa: &Mahasiswa) -> MahasiswaInput {
    MahasiswaInput {
        nim: mahasiswa.nim.clone(),
        nama_mahasiswa: mahasiswa.nama_mahasiswa.clone(),
        program_studi: mahasiswa.program_studi.clone(),
        jurusan: mahasiswa.jurusan.clone(),
    }
}

fn db_error(err: sqlx::Error) -> Response {
    error!(error = %err, "Operasi database gagal");
    page_error(
        StatusCode::INTERNAL_SERVER_ERROR,
        "Terjadi kesalahan saat mengakses data. Silakan coba lagi.",
    )
}

fn is_duplicate_nim(err: &sqlx::Error) -> bool {
    err.as_database_error()
        .and_then(|db| db.code())
        .is_some_and(|code| code == "23505")
}

pub async fn index(State(state): State<AppState>, Query(query): Query<SearchQuery>) -> Response {
    let q = query.q.unwrap_or_default();
    match database::list(&state.pool, &q).await {
        Ok(rows) => render(IndexTemplate {
            rows: &rows,
            q: &q,
            notice: query.status.as_deref().unwrap_or(""),
        }),
        Err(err) => db_error(err),
    }
}

pub async fn create() -> Response {
    let form = MahasiswaInput {
        nim: String::new(),
        nama_mahasiswa: String::new(),
        program_studi: String::new(),
        jurusan: String::new(),
    };
    render(CreateTemplate {
        error: "",
        form: &form,
    })
}

pub async fn store(State(state): State<AppState>, Form(raw): Form<MahasiswaInput>) -> Response {
    let input = match raw.clone().validate() {
        Ok(value) => value,
        Err(message) => {
            return (
                StatusCode::UNPROCESSABLE_ENTITY,
                render(CreateTemplate {
                    error: &message,
                    form: &raw,
                }),
            )
                .into_response();
        }
    };
    match database::insert(&state.pool, &input).await {
        Ok(()) => Redirect::to("/mahasiswa?status=created").into_response(),
        Err(err) if is_duplicate_nim(&err) => {
            let message = "NIM sudah digunakan.";
            (
                StatusCode::CONFLICT,
                render(CreateTemplate {
                    error: message,
                    form: &input,
                }),
            )
                .into_response()
        }
        Err(err) => db_error(err),
    }
}

pub async fn show(State(state): State<AppState>, Path(id): Path<i64>) -> Response {
    match database::find(&state.pool, id).await {
        Ok(Some(mahasiswa)) => render(DetailTemplate {
            mahasiswa: &mahasiswa,
        }),
        Ok(None) => page_error(StatusCode::NOT_FOUND, "Data mahasiswa tidak ditemukan."),
        Err(err) => db_error(err),
    }
}

pub async fn edit(State(state): State<AppState>, Path(id): Path<i64>) -> Response {
    match database::find(&state.pool, id).await {
        Ok(Some(mahasiswa)) => {
            let form = input_from(&mahasiswa);
            render(EditTemplate {
                error: "",
                mahasiswa: &mahasiswa,
                form: &form,
            })
        }
        Ok(None) => page_error(StatusCode::NOT_FOUND, "Data mahasiswa tidak ditemukan."),
        Err(err) => db_error(err),
    }
}

pub async fn update(
    State(state): State<AppState>,
    Path(id): Path<i64>,
    Form(raw): Form<MahasiswaInput>,
) -> Response {
    let mahasiswa = match database::find(&state.pool, id).await {
        Ok(Some(value)) => value,
        Ok(None) => return page_error(StatusCode::NOT_FOUND, "Data mahasiswa tidak ditemukan."),
        Err(err) => return db_error(err),
    };
    let input = match raw.clone().validate() {
        Ok(value) => value,
        Err(message) => {
            return (
                StatusCode::UNPROCESSABLE_ENTITY,
                render(EditTemplate {
                    error: &message,
                    mahasiswa: &mahasiswa,
                    form: &raw,
                }),
            )
                .into_response();
        }
    };
    match database::update(&state.pool, id, &input).await {
        Ok(0) => page_error(StatusCode::NOT_FOUND, "Data mahasiswa tidak ditemukan."),
        Ok(_) => Redirect::to("/mahasiswa?status=updated").into_response(),
        Err(err) if is_duplicate_nim(&err) => {
            let message = "NIM sudah digunakan.";
            (
                StatusCode::CONFLICT,
                render(EditTemplate {
                    error: message,
                    mahasiswa: &mahasiswa,
                    form: &input,
                }),
            )
                .into_response()
        }
        Err(err) => db_error(err),
    }
}

pub async fn delete(State(state): State<AppState>, Path(id): Path<i64>) -> Response {
    match database::delete(&state.pool, id).await {
        Ok(0) => page_error(StatusCode::NOT_FOUND, "Data mahasiswa tidak ditemukan."),
        Ok(_) => Redirect::to("/mahasiswa?status=deleted").into_response(),
        Err(err) => db_error(err),
    }
}
