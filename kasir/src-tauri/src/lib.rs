use rusqlite::{Connection, TransactionBehavior, params};
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use tauri::{AppHandle, Manager};
use tauri_plugin_sql::{Migration, MigrationKind};

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct CheckoutLineInput {
    product_id: i64,
    quantity: i64,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
struct CheckoutResult {
    id: i64,
    created_at: String,
    total: i64,
    paid: i64,
    change: i64,
}

#[derive(Debug)]
struct SaleProduct {
    name: String,
    price: i64,
    stock: i64,
    quantity: i64,
}

#[tauri::command]
fn finalize_transaction(
    app: AppHandle,
    lines: Vec<CheckoutLineInput>,
    paid: i64,
) -> Result<CheckoutResult, String> {
    if lines.is_empty() {
        return Err("Keranjang masih kosong.".into());
    }
    if paid < 0 {
        return Err("Jumlah pembayaran tidak valid.".into());
    }

    let app_config_dir = app.path().app_config_dir().map_err(|error| error.to_string())?;
    std::fs::create_dir_all(&app_config_dir).map_err(|error| error.to_string())?;
    let database_path = app_config_dir.join("kasir.db");
    let mut connection = Connection::open(database_path).map_err(|error| error.to_string())?;
    connection
        .pragma_update(None, "foreign_keys", "ON")
        .map_err(|error| error.to_string())?;
    let transaction = connection
        .transaction_with_behavior(TransactionBehavior::Immediate)
        .map_err(|error| error.to_string())?;

    let mut quantities = BTreeMap::<i64, i64>::new();
    for line in lines {
        if line.product_id <= 0 || line.quantity <= 0 {
            return Err("Produk atau jumlah barang tidak valid.".into());
        }
        let quantity = quantities.entry(line.product_id).or_default();
        *quantity = quantity
            .checked_add(line.quantity)
            .ok_or_else(|| "Jumlah barang terlalu besar.".to_string())?;
    }

    let mut sale_products = Vec::with_capacity(quantities.len());
    let mut total = 0_i64;
    for (product_id, quantity) in quantities {
        let product = transaction
            .query_row(
                "SELECT name, price, stock FROM products WHERE id = ?1 AND active = 1",
                [product_id],
                |row| {
                    Ok(SaleProduct {
                        name: row.get(0)?,
                        price: row.get(1)?,
                        stock: row.get(2)?,
                        quantity,
                    })
                },
            )
            .map_err(|error| match error {
                rusqlite::Error::QueryReturnedNoRows => {
                    "Salah satu produk sudah tidak aktif atau tidak ditemukan.".to_string()
                }
                other => other.to_string(),
            })?;

        if product.stock < quantity {
            return Err(format!(
                "Stok {} tidak cukup. Tersedia {} unit.",
                product.name, product.stock
            ));
        }
        total = total
            .checked_add(
                product
                    .price
                    .checked_mul(quantity)
                    .ok_or_else(|| "Total transaksi terlalu besar.".to_string())?,
            )
            .ok_or_else(|| "Total transaksi terlalu besar.".to_string())?;
        sale_products.push((product_id, product));
    }

    if paid < total {
        return Err("Uang yang diterima kurang dari total pembayaran.".into());
    }
    let change = paid
        .checked_sub(total)
        .ok_or_else(|| "Jumlah kembalian tidak valid.".to_string())?;
    let created_at: String = transaction
        .query_row("SELECT strftime('%Y-%m-%dT%H:%M:%fZ', 'now')", [], |row| row.get(0))
        .map_err(|error| error.to_string())?;

    transaction
        .execute(
            "INSERT INTO transactions (created_at, total, paid, change) VALUES (?1, ?2, ?3, ?4)",
            params![created_at, total, paid, change],
        )
        .map_err(|error| error.to_string())?;
    let transaction_id = transaction.last_insert_rowid();

    for (product_id, product) in sale_products {
        let subtotal = product
            .price
            .checked_mul(product.quantity)
            .ok_or_else(|| "Subtotal transaksi terlalu besar.".to_string())?;
        let changed = transaction
            .execute(
                "UPDATE products SET stock = stock - ?1 WHERE id = ?2 AND active = 1 AND stock >= ?1",
                params![product.quantity, product_id],
            )
            .map_err(|error| error.to_string())?;
        if changed != 1 {
            return Err(format!("Stok {} berubah. Muat ulang keranjang.", product.name));
        }
        transaction
            .execute(
                "INSERT INTO transaction_items
                 (transaction_id, product_id, product_name, unit_price, quantity, subtotal)
                 VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
                params![
                    transaction_id,
                    product_id,
                    product.name,
                    product.price,
                    product.quantity,
                    subtotal
                ],
            )
            .map_err(|error| error.to_string())?;
    }

    transaction.commit().map_err(|error| error.to_string())?;
    Ok(CheckoutResult {
        id: transaction_id,
        created_at,
        total,
        paid,
        change,
    })
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let migrations = vec![Migration {
        version: 1,
        description: "create_pos_tables",
        sql: "
            CREATE TABLE products (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL CHECK(length(trim(name)) > 0),
                price INTEGER NOT NULL CHECK(price > 0),
                stock INTEGER NOT NULL DEFAULT 0 CHECK(stock >= 0),
                active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0, 1))
            );

            CREATE TABLE transactions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                created_at TEXT NOT NULL,
                total INTEGER NOT NULL CHECK(total >= 0),
                paid INTEGER NOT NULL CHECK(paid >= total),
                change INTEGER NOT NULL CHECK(change = paid - total)
            );

            CREATE TABLE transaction_items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                transaction_id INTEGER NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
                product_id INTEGER NOT NULL REFERENCES products(id),
                product_name TEXT NOT NULL,
                unit_price INTEGER NOT NULL CHECK(unit_price > 0),
                quantity INTEGER NOT NULL CHECK(quantity > 0),
                subtotal INTEGER NOT NULL CHECK(subtotal = unit_price * quantity)
            );

            CREATE INDEX idx_transaction_items_transaction_id
                ON transaction_items(transaction_id);
        ",
        kind: MigrationKind::Up,
    }];

    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(
            tauri_plugin_sql::Builder::default()
                .add_migrations("sqlite:kasir.db", migrations)
                .build(),
        )
        .invoke_handler(tauri::generate_handler![finalize_transaction])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
