/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface RawIngredient {
  id: string;
  name: string;
  stock: number;         // current stock level
  unit: string;          // e.g., 'g', 'ml', 'pcs'
  minStock: number;      // threshold for warning
  costPerUnit: number;   // cost price per unit e.g., Rp 5 per gram
}

export interface FormulaItem {
  ingredientId: string;
  quantity: number;      // amount utilized per single unit of product
}

export interface Product {
  id: string;
  name: string;
  price: number;
  costPrice: number;     // calculated automatically or manually based on formula + markups
  category: string;      // e.g., 'Kopi', 'Teh', 'Roti'
  imageUrl?: string;     // product image
  formula: FormulaItem[]; // ingredients recipe
}

export interface CartItem {
  id: string;            // same as product.id but useful if expandable
  product: Product;
  quantity: number;
}

export interface SaleItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  costPrice: number;     // for calculating gross profit
  subtotal: number;
}

export interface Sale {
  id: string;
  timestamp: string;     // ISO format 
  items: SaleItem[];
  totalAmount: number;
  totalCost: number;      // sum of product costPrice * quantity
  profit: number;         // totalAmount - totalCost
  cashPaid: number;
  change: number;
  paymentMethod: 'Tunai' | 'QRIS' | 'Debit';
}

export type UserRole = 'kasir' | 'logistic' | 'admin';

export interface User {
  username: string;
  fullName: string;
  role: UserRole;
}

export interface StockMovement {
  id: string;
  ingredientId: string;
  ingredientName: string;
  type: 'MASUK' | 'KELUAR' | 'PENJUALAN' | 'PENYESUAIAN';
  quantity: number;       // absolute value of change
  timestamp: string;      // ISO format
  notes: string;          // e.g., "Penjualan Sale-102", "Restock Suplier A"
}
