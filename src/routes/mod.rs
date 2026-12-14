pub mod mahasiswa;

use axum::{Router, routing::get};

pub fn router() -> Router<crate::database::AppState> {
    Router::new()
        .route(
            "/",
            get(|| async { axum::response::Redirect::to("/mahasiswa") }),
        )
        .merge(mahasiswa::router())
}
