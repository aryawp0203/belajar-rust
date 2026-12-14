mod config;
mod database;
mod handlers;
mod models;
mod routes;

use std::net::SocketAddr;

use axum::Router;
use config::Config;
use database::AppState;
use tokio::net::TcpListener;
use tower_http::trace::TraceLayer;
use tracing::info;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    dotenvy::dotenv().ok();
    tracing_subscriber::fmt()
        .with_env_filter(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "rust_mahasiswa=info,tower_http=info".into()),
        )
        .init();

    let config = Config::from_env()?;
    let pool = database::connect(&config.database_url).await?;
    sqlx::migrate!().run(&pool).await?;

    let app = Router::new()
        .merge(routes::router())
        .with_state(AppState { pool })
        .layer(TraceLayer::new_for_http());

    let address = SocketAddr::new(config.host, config.port);
    let listener = TcpListener::bind(address).await?;
    info!(%address, "Aplikasi berjalan");
    axum::serve(listener, app).await?;
    Ok(())
}
