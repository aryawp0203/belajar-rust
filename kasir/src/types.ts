export interface Product {
  id: number;
  name: string;
  price: number;
  stock: number;
  active: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Transaction {
  id: number;
  createdAt: string;
  total: number;
  paid: number;
  change: number;
}

export interface TransactionItem {
  id: number;
  productId: number;
  productName: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export interface CheckoutResult {
  id: number;
  createdAt: string;
  total: number;
  paid: number;
  change: number;
}
