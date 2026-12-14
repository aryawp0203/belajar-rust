use std::{env, net::IpAddr};

pub struct Config {
    pub database_url: String,
    pub host: IpAddr,
    pub port: u16,
}

impl Config {
    pub fn from_env() -> Result<Self, Box<dyn std::error::Error>> {
        let database_url = env::var("DATABASE_URL")?;
        let host = env::var("APP_HOST")
            .unwrap_or_else(|_| "127.0.0.1".into())
            .parse()?;
        let port = env::var("APP_PORT")
            .unwrap_or_else(|_| "3000".into())
            .parse()?;
        Ok(Self {
            database_url,
            host,
            port,
        })
    }
}
