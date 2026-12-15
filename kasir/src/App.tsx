import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import {
  archiveProduct,
  getTransactionItems,
  listProducts,
  listTransactions,
  restoreProduct,
  saveProduct,
} from "./database";
import type { CartItem, CheckoutResult, Product, Transaction, TransactionItem } from "./types";
import "./App.css";

type Page = "sale" | "products" | "history";
type ProductDraft = { name: string; price: string; stock: string };

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function App() {
  const [page, setPage] = useState<Page>("sale");
  const [products, setProducts] = useState<Product[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState("");
  const [payment, setPayment] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [productDialog, setProductDialog] = useState<Product | null | false>(false);
  const [productFormError, setProductFormError] = useState("");
  const [historyDetail, setHistoryDetail] = useState<{ transaction: Transaction; items: TransactionItem[] } | null>(null);
  const [receipt, setReceipt] = useState<CheckoutResult | null>(null);

  const refresh = useCallback(async () => {
    const [nextProducts, nextTransactions] = await Promise.all([listProducts(), listTransactions()]);
    setProducts(nextProducts);
    setTransactions(nextTransactions);
  }, []);

  useEffect(() => {
    refresh()
      .catch((cause: unknown) => setError(errorMessage(cause)))
      .finally(() => setLoading(false));
  }, [refresh]);

  const activeProducts = products.filter((product) => product.active === 1);
  const filteredProducts = useMemo(() => {
    const needle = search.trim().toLocaleLowerCase("id-ID");
    return activeProducts.filter((product) => product.name.toLocaleLowerCase("id-ID").includes(needle));
  }, [activeProducts, search]);
  const total = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const paid = Number(payment) || 0;
  const validPayment = Number.isSafeInteger(paid);
  const change = Math.max(0, paid - total);
  const stockCount = activeProducts.reduce((sum, product) => sum + product.stock, 0);

  function setQuantity(product: Product, delta: number) {
    const found = cart.find((item) => item.product.id === product.id);
    const nextQuantity = (found?.quantity ?? 0) + delta;
    if (nextQuantity > product.stock) {
      setNotice(`Stok ${product.name} hanya ${product.stock} barang.`);
      return;
    }
    setNotice("");
    if (nextQuantity <= 0) {
      setCart(cart.filter((item) => item.product.id !== product.id));
    } else if (found) {
      setCart(cart.map((item) => item.product.id === product.id ? { ...item, quantity: nextQuantity } : item));
    } else {
      setCart([...cart, { product, quantity: nextQuantity }]);
    }
  }

  async function checkout() {
    setError("");
    setNotice("");
    let result: CheckoutResult;
    try {
      result = await invoke<CheckoutResult>("finalize_transaction", {
        lines: cart.map(({ product, quantity }) => ({ productId: product.id, quantity })),
        paid,
      });
    } catch (cause) {
      setError(errorMessage(cause));
      await refresh().catch(() => undefined);
      return;
    }
    setReceipt(result);
    setCart([]);
    setPayment("");
    await refresh().catch((cause: unknown) => setError(errorMessage(cause)));
  }

  async function submitProduct(event: FormEvent<HTMLFormElement>, draft: ProductDraft) {
    event.preventDefault();
    const name = draft.name.trim();
    const price = Number(draft.price);
    const stock = Number(draft.stock);
    if (!name || !Number.isSafeInteger(price) || price <= 0 || !Number.isSafeInteger(stock) || stock < 0) {
      setProductFormError("Isi nama produk, harga Rupiah positif, dan stok bilangan bulat minimal 0.");
      return;
    }
    const editingProductId = productDialog === null || productDialog === false ? undefined : productDialog.id;
    const wasEditing = editingProductId !== undefined;
    try {
      await saveProduct({ name, price, stock }, editingProductId);
      setProducts(await listProducts());
    } catch (cause) {
      setProductFormError(errorMessage(cause));
      return;
    }
    setProductDialog(false);
    setProductFormError("");
    setError("");
    setNotice(wasEditing ? "Produk berhasil diperbarui." : "Produk berhasil ditambahkan.");
  }

  async function handleArchive(product: Product) {
    if (!window.confirm(`Arsipkan ${product.name}? Produk tidak akan muncul saat transaksi.`)) return;
    try {
      await archiveProduct(product.id);
      setCart((current) => current.filter((item) => item.product.id !== product.id));
      setNotice(`${product.name} dipindahkan ke arsip.`);
      await refresh();
    } catch (cause) {
      setError(errorMessage(cause));
    }
  }

  async function handleRestore(product: Product) {
    try {
      await restoreProduct(product.id);
      setNotice(`${product.name} sudah aktif kembali dan tersedia untuk transaksi.`);
      setError("");
      await refresh();
    } catch (cause) {
      setError(errorMessage(cause));
    }
  }

  async function openHistory(transaction: Transaction) {
    try {
      const items = await getTransactionItems(transaction.id);
      setHistoryDetail({ transaction, items });
    } catch (cause) {
      setError(errorMessage(cause));
    }
  }

  if (loading) return <main className="boot-screen"><div className="spinner" /><p>Membuka kasir…</p></main>;
  if (error && products.length === 0 && transactions.length === 0) {
    return <main className="boot-screen"><div className="error-card"><span className="eyebrow">KASIR LOKAL</span><h1>Database belum siap</h1><p>{error}</p><button className="button primary" onClick={() => { setLoading(true); setError(""); refresh().catch((cause: unknown) => setError(errorMessage(cause))).finally(() => setLoading(false)); }}>Coba lagi</button></div></main>;
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark">K</div><div><strong>kiosku</strong><small>POS TOKO</small></div></div>
        <div className="nav-label">MENU UTAMA</div>
        <nav className="navigation" aria-label="Navigasi utama">
          <button className={page === "sale" ? "nav-item selected" : "nav-item"} onClick={() => setPage("sale")}><span className="nav-icon">▦</span>Transaksi</button>
          <button className={page === "products" ? "nav-item selected" : "nav-item"} onClick={() => setPage("products")}><span className="nav-icon">▤</span>Produk</button>
          <button className={page === "history" ? "nav-item selected" : "nav-item"} onClick={() => setPage("history")}><span className="nav-icon">◷</span>Riwayat</button>
        </nav>
        <div className="sidebar-bottom"><div className="offline-dot" /><span>Database lokal aktif</span></div>
      </aside>

      <main className="main-area">
        <header className="topbar"><div className="breadcrumb">Kasir <span>/</span> {pageTitle(page)}</div><div className="today-pill"><span>●</span> Operasional toko</div></header>
        {(error || notice) && <div className={error ? "toast error-toast" : "toast success-toast"} role="status">{error || notice}<button onClick={() => { setError(""); setNotice(""); }} aria-label="Tutup">×</button></div>}

        {page === "sale" && <section className="workspace sale-workspace">
          <div className="page-heading"><div><span className="eyebrow">POINT OF SALE</span><h1>Transaksi baru</h1><p>Pilih produk untuk mulai melayani pelanggan.</p></div><div className="stat-chip"><span className="stat-icon">▣</span><div><small>Produk tersedia</small><strong>{activeProducts.length} produk</strong></div></div></div>
          <div className="sale-layout">
            <section className="catalog-panel panel">
              <div className="panel-heading"><div><h2>Pilih produk</h2><p>{activeProducts.length} produk aktif · {stockCount} stok</p></div></div>
              <label className="search-box"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari nama produk…" aria-label="Cari produk" /></label>
              <div className="product-grid">
                {filteredProducts.map((product, index) => {
                  const item = cart.find((line) => line.product.id === product.id);
                  return <button key={product.id} className={`product-card tone-${index % 5}`} onClick={() => setQuantity(product, 1)} disabled={product.stock < 1}>
                    <div className="product-card-top"><span className="product-symbol">{product.name.trim().charAt(0).toLocaleUpperCase("id-ID")}</span>{item && <span className="in-cart">{item.quantity} di keranjang</span>}</div>
                    <strong>{product.name}</strong><span className="product-price">{rupiah.format(product.price)}</span><small className={product.stock === 0 ? "out-stock" : "stock-label"}>{product.stock === 0 ? "Stok habis" : `Stok ${product.stock}`}</small>
                  </button>;
                })}
                {filteredProducts.length === 0 && <div className="empty-state compact-empty"><span>⌕</span><strong>Produk tidak ditemukan</strong><p>Coba kata pencarian lain atau tambahkan produk baru.</p></div>}
              </div>
            </section>

            <aside className="cart-panel panel">
              <div className="cart-heading"><div><h2>Keranjang</h2><p>{cart.reduce((sum, item) => sum + item.quantity, 0)} item dipilih</p></div><span className="cart-count">{cart.length}</span></div>
              <div className="cart-items">
                {cart.map((item) => <div className="cart-row" key={item.product.id}>
                  <div className="cart-avatar">{item.product.name.charAt(0).toLocaleUpperCase("id-ID")}</div><div className="cart-item-main"><strong>{item.product.name}</strong><small>{rupiah.format(item.product.price)}</small><div className="quantity-control"><button onClick={() => setQuantity(item.product, -1)} aria-label={`Kurangi ${item.product.name}`}>−</button><span>{item.quantity}</span><button onClick={() => setQuantity(item.product, 1)} aria-label={`Tambah ${item.product.name}`}>+</button></div></div><strong className="line-total">{rupiah.format(item.product.price * item.quantity)}</strong>
                </div>)}
                {cart.length === 0 && <div className="cart-empty"><div className="bag-icon">⌑</div><strong>Keranjang masih kosong</strong><p>Pilih produk dari katalog untuk menambahkannya.</p></div>}
              </div>
              <div className="cart-summary"><div className="summary-line"><span>Subtotal</span><strong>{rupiah.format(total)}</strong></div><div className="summary-line grand-total"><span>Total pembayaran</span><strong>{rupiah.format(total)}</strong></div>
                <label className="field-label" htmlFor="payment">Uang diterima</label><div className="money-input"><span>Rp</span><input id="payment" inputMode="numeric" value={payment} onChange={(event) => setPayment(event.target.value.replace(/\D/g, ""))} placeholder="0" disabled={cart.length === 0} /></div>
                <div className="change-line"><span>Kembalian</span><strong>{rupiah.format(change)}</strong></div>
                <button className="button primary checkout-button" onClick={checkout} disabled={cart.length === 0 || !validPayment || paid < total}>Bayar sekarang <span>→</span></button>
              </div>
            </aside>
          </div>
        </section>}

        {page === "products" && <section className="workspace">
          <div className="page-heading"><div><span className="eyebrow">KATALOG TOKO</span><h1>Manajemen produk</h1><p>Kelola nama, harga, dan ketersediaan stok produk.</p></div><button className="button primary" onClick={() => { setProductFormError(""); setProductDialog(null); }}><span className="button-plus">＋</span> Tambah produk</button></div>
          <div className="metrics-row"><div className="metric-card"><span className="metric-icon purple">▤</span><div><small>Total produk aktif</small><strong>{activeProducts.length}</strong></div></div><div className="metric-card"><span className="metric-icon green">▣</span><div><small>Jumlah stok tersedia</small><strong>{stockCount} <small>unit</small></strong></div></div><div className="metric-card"><span className="metric-icon orange">◷</span><div><small>Perlu restok</small><strong>{activeProducts.filter((product) => product.stock <= 5).length} <small>produk</small></strong></div></div></div>
          <section className="panel table-panel"><div className="table-header"><div><h2>Daftar produk</h2><p>Produk aktif dan arsip</p></div><span className="table-count">{products.length} produk</span></div>
            {products.length === 0 ? <div className="empty-state"><span>▤</span><strong>Belum ada produk</strong><p>Tambahkan produk pertama untuk memulai transaksi.</p></div> : <div className="table-scroll"><table><thead><tr><th>NAMA PRODUK</th><th>HARGA</th><th>STOK</th><th>STATUS</th><th className="align-right">AKSI</th></tr></thead><tbody>{products.map((product) => <tr key={product.id}>
              <td><div className="table-product"><span className="table-avatar">{product.name.charAt(0).toLocaleUpperCase("id-ID")}</span><strong>{product.name}</strong></div></td><td className="price-cell">{rupiah.format(product.price)}</td><td><span className={product.stock <= 5 && product.active === 1 ? "stock-badge low" : "stock-badge"}>{product.stock} unit</span></td><td><span className={product.active ? "status-badge active-status" : "status-badge archived-status"}><i />{product.active ? "Aktif" : "Diarsipkan"}</span></td><td><div className="row-actions">{product.active === 1 ? <><button className="text-action" onClick={() => setProductDialog(product)}>Ubah</button><button className="text-action danger-action" onClick={() => handleArchive(product)}>Arsip</button></> : <button className="text-action" onClick={() => handleRestore(product)}>Aktifkan kembali</button>}</div></td>
            </tr>)}</tbody></table></div>}
          </section>
        </section>}

        {page === "history" && <section className="workspace">
          <div className="page-heading"><div><span className="eyebrow">AKTIVITAS TOKO</span><h1>Riwayat transaksi</h1><p>Lihat transaksi yang tersimpan di perangkat ini.</p></div><div className="stat-chip"><span className="stat-icon">◷</span><div><small>Total transaksi</small><strong>{transactions.length} transaksi</strong></div></div></div>
          <section className="panel table-panel history-panel"><div className="table-header"><div><h2>Semua transaksi</h2><p>Urutan terbaru ke terlama</p></div><span className="table-count">{transactions.length} transaksi</span></div>
            {transactions.length === 0 ? <div className="empty-state"><span>◷</span><strong>Belum ada transaksi</strong><p>Transaksi yang selesai akan muncul di sini.</p></div> : <div className="table-scroll"><table><thead><tr><th>ID TRANSAKSI</th><th>TANGGAL & WAKTU</th><th>TOTAL</th><th>DIBAYAR</th><th>KEMBALIAN</th><th className="align-right">DETAIL</th></tr></thead><tbody>{transactions.map((transaction) => <tr key={transaction.id}><td><span className="transaction-id">TRX-{String(transaction.id).padStart(5, "0")}</span></td><td>{formatDate(transaction.createdAt)}</td><td className="price-cell">{rupiah.format(transaction.total)}</td><td>{rupiah.format(transaction.paid)}</td><td>{rupiah.format(transaction.change)}</td><td><div className="row-actions"><button className="text-action" onClick={() => openHistory(transaction)}>Lihat detail →</button></div></td></tr>)}</tbody></table></div>}
          </section>
        </section>}
        <footer className="footer-note"><span>kiosku POS</span><span>Data tersimpan aman di perangkat ini</span></footer>
      </main>

      {productDialog !== false && <ProductModal product={productDialog} error={productFormError} onClose={() => { setProductDialog(false); setProductFormError(""); }} onSubmit={submitProduct} />}
      {historyDetail && <TransactionModal detail={historyDetail} onClose={() => setHistoryDetail(null)} />}
      {receipt && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setReceipt(null); }}><section className="modal receipt-modal" role="dialog" aria-modal="true" aria-labelledby="receipt-title"><button className="modal-close" onClick={() => setReceipt(null)} aria-label="Tutup">×</button><div className="receipt-check">✓</div><span className="eyebrow">PEMBAYARAN BERHASIL</span><h2 id="receipt-title">Transaksi selesai</h2><p className="modal-subtitle">TRX-{String(receipt.id).padStart(5, "0")} · {formatDate(receipt.createdAt)}</p><div className="receipt-amount"><span>Total belanja</span><strong>{rupiah.format(receipt.total)}</strong></div><div className="receipt-amount"><span>Uang diterima</span><strong>{rupiah.format(receipt.paid)}</strong></div><div className="receipt-change"><span>Kembalian</span><strong>{rupiah.format(receipt.change)}</strong></div><button className="button primary modal-submit" onClick={() => setReceipt(null)}>Selesai</button></section></div>}
    </div>
  );
}

function ProductModal({ product, error, onClose, onSubmit }: { product: Product | null; error: string; onClose: () => void; onSubmit: (event: FormEvent<HTMLFormElement>, draft: ProductDraft) => void }) {
  const [draft, setDraft] = useState<ProductDraft>({ name: product?.name ?? "", price: product ? String(product.price) : "", stock: product ? String(product.stock) : "" });
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="product-modal-title"><button className="modal-close" onClick={onClose} aria-label="Tutup">×</button><span className="eyebrow">KATALOG TOKO</span><h2 id="product-modal-title">{product ? "Ubah produk" : "Tambah produk"}</h2><p className="modal-subtitle">Informasi produk digunakan saat transaksi.</p>{error && <p className="form-error" role="alert">{error}</p>}<form onSubmit={(event) => onSubmit(event, draft)} className="product-form">
    <label>Nama produk<input autoFocus value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} placeholder="Contoh: Kopi susu" /></label>
    <label>Harga jual<div className="form-money"><span>Rp</span><input inputMode="numeric" value={draft.price} onChange={(event) => setDraft({ ...draft, price: event.target.value.replace(/\D/g, "") })} placeholder="15000" /></div></label>
    <label>Jumlah stok<input inputMode="numeric" value={draft.stock} onChange={(event) => setDraft({ ...draft, stock: event.target.value.replace(/\D/g, "") })} placeholder="0" /></label>
    <div className="modal-actions"><button type="button" className="button secondary" onClick={onClose}>Batal</button><button type="submit" className="button primary">{product ? "Simpan perubahan" : "Simpan produk"}</button></div>
  </form></section></div>;
}

function TransactionModal({ detail, onClose }: { detail: { transaction: Transaction; items: TransactionItem[] }; onClose: () => void }) {
  const { transaction, items } = detail;
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section className="modal transaction-modal" role="dialog" aria-modal="true" aria-labelledby="transaction-modal-title"><button className="modal-close" onClick={onClose} aria-label="Tutup">×</button><span className="eyebrow">DETAIL TRANSAKSI</span><h2 id="transaction-modal-title">TRX-{String(transaction.id).padStart(5, "0")}</h2><p className="modal-subtitle">{formatDate(transaction.createdAt)}</p><div className="detail-items">{items.map((item) => <div className="detail-item" key={item.id}><div><strong>{item.productName}</strong><small>{item.quantity} × {rupiah.format(item.unitPrice)}</small></div><strong>{rupiah.format(item.subtotal)}</strong></div>)}</div><div className="detail-totals"><div><span>Total</span><strong>{rupiah.format(transaction.total)}</strong></div><div><span>Dibayar</span><strong>{rupiah.format(transaction.paid)}</strong></div><div><span>Kembalian</span><strong>{rupiah.format(transaction.change)}</strong></div></div><button className="button secondary modal-submit" onClick={onClose}>Tutup</button></section></div>;
}

function pageTitle(page: Page) {
  if (page === "products") return "Produk";
  if (page === "history") return "Riwayat";
  return "Transaksi";
}

function errorMessage(cause: unknown) {
  if (cause instanceof Error) return cause.message;
  return String(cause);
}

export default App;
