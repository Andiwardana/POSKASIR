/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { RawIngredient, Product, Sale, StockMovement } from '../types';

export const INITIAL_INGREDIENTS: RawIngredient[] = [
  { id: 'ing-1', name: 'Biji Kopi Arabika', stock: 5000, unit: 'g', minStock: 1000, costPerUnit: 250 }, // Rp 250 / gram
  { id: 'ing-2', name: 'Susu Segar (UHT)', stock: 10000, unit: 'ml', minStock: 2000, costPerUnit: 25 },    // Rp 25 / ml
  { id: 'ing-3', name: 'Sirup Gula Aren', stock: 3000, unit: 'ml', minStock: 500, costPerUnit: 40 },    // Rp 40 / ml
  { id: 'ing-4', name: 'Bubuk Cokelat Murni', stock: 2000, unit: 'g', minStock: 500, costPerUnit: 150 }, // Rp 150 / gram
  { id: 'ing-5', name: 'Cup Dingin & Sedotan', stock: 500, unit: 'pcs', minStock: 100, costPerUnit: 1200 }, // Rp 1200 / pcs
  { id: 'ing-6', name: 'Daun Teh Hijau Jasmine', stock: 1500, unit: 'g', minStock: 300, costPerUnit: 180 }, // Rp 180 / gram
  { id: 'ing-7', name: 'Roti Slices', stock: 80, unit: 'pcs', minStock: 20, costPerUnit: 1500 },          // Rp 1500 / pcs
  { id: 'ing-8', name: 'Keju Cheddar Parut', stock: 1500, unit: 'g', minStock: 350, costPerUnit: 120 },    // Rp 120 / g
  { id: 'ing-9', name: 'Mentega Margarin', stock: 1000, unit: 'g', minStock: 200, costPerUnit: 60 }        // Rp 60 / g
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'Kopi Susu Gula Aren',
    price: 22000,
    costPrice: 11150, // Calculated dynamically but good to have a default: 15g coffee (3750) + 150ml milk (3750) + 30ml gularen (1200) + 1 cup (1200) = 9900
    category: 'Minuman Kopi',
    imageUrl: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&q=80&w=400',
    formula: [
      { ingredientId: 'ing-1', quantity: 15 },  // 15g Biji Kopi
      { ingredientId: 'ing-2', quantity: 150 }, // 150ml Susu
      { ingredientId: 'ing-3', quantity: 30 },  // 30ml Gula Aren
      { ingredientId: 'ing-5', quantity: 1 }    // 1 Cup
    ]
  },
  {
    id: 'prod-2',
    name: 'Es Kopi Americano',
    price: 18000,
    costPrice: 5700, // 18g coffee (4500) + 1 Cup (1200) = 5700
    category: 'Minuman Kopi',
    imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&q=80&w=400',
    formula: [
      { ingredientId: 'ing-1', quantity: 18 },  // 18g Biji Kopi
      { ingredientId: 'ing-5', quantity: 1 }    // 1 Cup
    ]
  },
  {
    id: 'prod-3',
    name: 'Es Coklat Premium',
    price: 20000,
    costPrice: 8150, // 25g cokelat (3750) + 120ml milk (3000) + 1 cup (1200) = 7950
    category: 'Minuman Non-Kopi',
    imageUrl: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&q=80&w=400',
    formula: [
      { ingredientId: 'ing-4', quantity: 25 },  // 25g Bubuk Cokelat
      { ingredientId: 'ing-2', quantity: 120 }, // 120ml Susu
      { ingredientId: 'ing-5', quantity: 1 }    // 1 Cup
    ]
  },
  {
    id: 'prod-4',
    name: 'Es Teh Hijau Jasmine',
    price: 15000,
    costPrice: 4200, // 10g Teh (1800) + 30ml Sugar (1200) + 1 cup (1200) = 4200
    category: 'Minuman Non-Kopi',
    imageUrl: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=400',
    formula: [
      { ingredientId: 'ing-6', quantity: 10 },  // 10g Daun Teh
      { ingredientId: 'ing-3', quantity: 30 },  // 30ml Gula Aren (sebagai pemanis)
      { ingredientId: 'ing-5', quantity: 1 }    // 1 Cup
    ]
  },
  {
    id: 'prod-5',
    name: 'Roti Bakar Keju Spektakuler',
    price: 18000,
    costPrice: 7100, // 2 Roti (3000) + 30g Keju (3600) + 10g Mentega (500) = 7100
    category: 'Makanan',
    imageUrl: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&q=80&w=400',
    formula: [
      { ingredientId: 'ing-7', quantity: 2 },   // 2 Lembar Roti
      { ingredientId: 'ing-8', quantity: 30 },  // 30g Keju Cheddar
      { ingredientId: 'ing-9', quantity: 10 }   // 10g Mentega
    ]
  }
];

// Generate sales history for the past 7 days to seed graphs and report dashboards
export function generateMockSalesAndMovements(): { sales: Sale[]; movements: StockMovement[] } {
  const sales: Sale[] = [];
  const movements: StockMovement[] = [];
  const now = new Date();

  // Categories helper to map cost correctly
  const productsMap = new Map<string, Product>();
  INITIAL_PRODUCTS.forEach(p => productsMap.set(p.id, p));

  const paymentMethods: ('Tunai' | 'QRIS' | 'Debit')[] = ['Tunai', 'QRIS', 'Debit', 'QRIS', 'Tunai'];

  let saleCounter = 1001;
  let movementCounter = 5001;

  // Let's create transactions for the last 7 days
  for (let i = 6; i >= 0; i--) {
    const day = new Date();
    day.setDate(now.getDate() - i);
    // Number of transactions in a day (random between 8 and 18)
    const txCount = 8 + Math.floor(Math.random() * 11);

    for (let j = 0; j < txCount; j++) {
      // Pick random hours between 08:00 and 21:00
      const hour = 8 + Math.floor(Math.random() * 14);
      const minute = Math.floor(Math.random() * 60);
      const timestamp = new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour, minute).toISOString();

      // Number of unique items (1 to 3)
      const itemCount = 1 + Math.floor(Math.random() * 3);
      const itemsList: any[] = [];
      let totalAmount = 0;
      let totalCost = 0;

      const selectedIds = new Set<string>();

      for (let k = 0; k < itemCount; k++) {
        // Find a random product
        const prod = INITIAL_PRODUCTS[Math.floor(Math.random() * INITIAL_PRODUCTS.length)];
        if (selectedIds.has(prod.id)) continue;
        selectedIds.add(prod.id);

        const qty = 1 + Math.floor(Math.random() * 2); // 1 or 2 items
        const subtotal = prod.price * qty;
        totalAmount += subtotal;
        totalCost += (prod.costPrice || 5000) * qty;

        itemsList.push({
          productId: prod.id,
          productName: prod.name,
          quantity: qty,
          price: prod.price,
          costPrice: prod.costPrice,
          subtotal: subtotal
        });

        // For each item, add Stock movements for ITS formula
        prod.formula.forEach((formulaItem) => {
          const ing = INITIAL_INGREDIENTS.find(ig => ig.id === formulaItem.ingredientId);
          if (ing) {
            movements.push({
              id: `mov-${movementCounter++}`,
              ingredientId: ing.id,
              ingredientName: ing.name,
              type: 'PENJUALAN',
              quantity: formulaItem.quantity * qty,
              timestamp,
              notes: `Penjualan #${saleCounter} (x${qty} ${prod.name})`
            });
          }
        });
      }

      if (itemsList.length === 0) continue;

      const payMethod = paymentMethods[Math.floor(Math.random() * paymentMethods.length)];
      // Cash payment change calculation
      let cashPaid = totalAmount;
      let change = 0;
      if (payMethod === 'Tunai') {
        const cashOptions = [10000, 20000, 50000, 100000];
        const roundedMin = Math.ceil(totalAmount / 10000) * 10000;
        cashPaid = roundedMin;
        if (Math.random() > 0.5) {
          cashPaid += 50000;
        }
        change = cashPaid - totalAmount;
      }

      sales.push({
        id: `TX-${saleCounter}`,
        timestamp,
        items: itemsList,
        totalAmount,
        totalCost,
        profit: totalAmount - totalCost,
        cashPaid,
        change,
        paymentMethod: payMethod
      });

      saleCounter++;
    }
    
    // Add 1 Restock event per day for randomness
    const restockHour = 7 + Math.floor(Math.random() * 2); // 7 AM - 9 AM
    const restockTimestamp = new Date(day.getFullYear(), day.getMonth(), day.getDate(), restockHour, 0).toISOString();
    
    // Restock 2-3 ingredients
    const countRestocks = 2 + Math.floor(Math.random() * 2);
    for (let r = 0; r < countRestocks; r++) {
      const ing = INITIAL_INGREDIENTS[Math.floor(Math.random() * INITIAL_INGREDIENTS.length)];
      const restockAmt = ing.unit === 'pcs' ? 50 : 2000;
      movements.push({
        id: `mov-${movementCounter++}`,
        ingredientId: ing.id,
        ingredientName: ing.name,
        type: 'MASUK',
        quantity: restockAmt,
        timestamp: restockTimestamp,
        notes: `Restock rutin Gudang A`
      });
    }
  }

  // Sort chronologically
  sales.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  movements.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  return { sales, movements };
}
