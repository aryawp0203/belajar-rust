import Database from "@tauri-apps/plugin-sql";
import type { Product, Transaction, TransactionItem } from "./types";

let databasePromise: Promise<Database> | undefined;

export function getDatabase(): Promise<Database> {
  databasePromise ??= Database.load("sqlite:kasir.db").catch((error: unknown) => {
    databasePromise = undefined;
    throw error;
  });
  return databasePromise;
}

export async function listProducts(includeArchived = true): Promise<Product[]> {
  const db = await getDatabase();
  const filter = includeArchived ? "" : "WHERE active = 1";
  return db.select<Product[]>(
    `SELECT id, name, price, stock, active FROM products ${filter} ORDER BY active DESC, name COLLATE NOCASE ASC`,
  );
}

export async function saveProduct(product: Pick<Product, "name" | "price" | "stock">, id?: number) {
  const db = await getDatabase();
  if (id === undefined) {
    await db.execute(
      "INSERT INTO products (name, price, stock) VALUES ($1, $2, $3)",
      [product.name.trim(), product.price, product.stock],
    );
  } else {
    const products = await db.select<Product[]>(
      "SELECT id, name, price, stock, active FROM products WHERE id = $1",
      [id],
    );
    const existing = products[0];
    if (!existing) {
      throw new Error("Produk sudah tidak ada. Muat ulang daftar produk lalu coba lagi.");
    }
    if (existing.active !== 1) {
      throw new Error("Produk sudah diarsipkan dan tidak dapat diubah.");
    }

    await db.execute(
      "UPDATE products SET name = $1, price = $2, stock = $3 WHERE id = $4",
      [product.name.trim(), product.price, product.stock, id],
    );
    const updatedProducts = await db.select<Product[]>(
      "SELECT id, name, price, stock, active FROM products WHERE id = $1",
      [id],
    );
    const updated = updatedProducts[0];
    if (
      !updated ||
      updated.active !== 1 ||
      updated.name !== product.name.trim() ||
      updated.price !== product.price ||
      updated.stock !== product.stock
    ) {
      throw new Error("Perubahan produk belum tersimpan. Muat ulang daftar produk lalu coba lagi.");
    }
  }
}

export async function archiveProduct(id: number) {
  const db = await getDatabase();
  await db.execute("UPDATE products SET active = 0 WHERE id = $1", [id]);
}

export async function restoreProduct(id: number) {
  const db = await getDatabase();
  await db.execute("UPDATE products SET active = 1 WHERE id = $1 AND active = 0", [id]);
}

export async function listTransactions(): Promise<Transaction[]> {
  const db = await getDatabase();
  return db.select<Transaction[]>(
    "SELECT id, created_at AS createdAt, total, paid, change FROM transactions ORDER BY id DESC",
  );
}

export async function getTransactionItems(transactionId: number): Promise<TransactionItem[]> {
  const db = await getDatabase();
  return db.select<TransactionItem[]>(
    `SELECT id, product_id AS productId, product_name AS productName,
            unit_price AS unitPrice, quantity, subtotal
     FROM transaction_items WHERE transaction_id = $1 ORDER BY id ASC`,
    [transactionId],
  );
}
