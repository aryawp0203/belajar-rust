use axum::{
    Router,
    routing::{get, post},
};

use crate::{database::AppState, handlers::mahasiswa};

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/mahasiswa", get(mahasiswa::index).post(mahasiswa::store))
        .route("/mahasiswa/create", get(mahasiswa::create))
        .route("/mahasiswa/{id}", get(mahasiswa::show))
        .route("/mahasiswa/{id}/edit", get(mahasiswa::edit))
        .route("/mahasiswa/{id}/update", post(mahasiswa::update))
        .route("/mahasiswa/{id}/delete", post(mahasiswa::delete))
}
