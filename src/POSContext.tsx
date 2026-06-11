/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { RawIngredient, Product, Sale, StockMovement, CartItem, SaleItem, User, UserRole } from './types';
import { INITIAL_INGREDIENTS, INITIAL_PRODUCTS, generateMockSalesAndMovements } from './data/initialData';

interface POSContextType {
  ingredients: RawIngredient[];
  products: Product[];
  sales: Sale[];
  movements: StockMovement[];
  cart: CartItem[];
  activeTab: 'kasir' | 'produk' | 'stok' | 'laporan';
  setActiveTab: (tab: 'kasir' | 'produk' | 'stok' | 'laporan') => void;
  // Auth state
  currentUser: User | null;
  login: (username: string, password: string) => { success: boolean; error?: string };
  logout: () => void;
  // Ingredients management
  addIngredient: (ing: Omit<RawIngredient, 'id' | 'stock'> & { stock?: number }) => void;
  updateIngredient: (id: string, ing: Partial<RawIngredient>) => void;
  deleteIngredient: (id: string) => void;
  // Product & Formula management
  addProduct: (prod: Omit<Product, 'id' | 'costPrice'>) => void;
  updateProduct: (id: string, prod: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  // Cart management
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateCartQty: (productId: string, qty: number) => void;
  clearCart: () => void;
  // Checkout
  checkout: (paymentMethod: 'Tunai' | 'QRIS' | 'Debit', cashPaid: number) => { success: boolean; change?: number; error?: string };
  // Stock adjustments
  addStockManual: (ingredientId: string, amount: number, notes?: string) => void;
  adjustStockManual: (ingredientId: string, newStockLevel: number, notes?: string) => void;
  // Utils
  calculateProductCost: (formula: { ingredientId: string; quantity: number }[]) => number;
  resetToDefaults: () => void;
  lowStockItems: RawIngredient[];
}

const POSContext = createContext<POSContextType | undefined>(undefined);

export function POSProvider({ children }: { children: React.ReactNode }) {
  const [ingredients, setIngredients] = useState<RawIngredient[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [activeTab, setActiveTab] = useState<'kasir' | 'produk' | 'stok' | 'laporan'>('kasir');
  
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem('pos_current_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const login = (username: string, password: string): { success: boolean; error?: string } => {
    const u = username.trim().toLowerCase();
    const p = password.trim();

    if (u === 'kasir' && p === '123') {
      const user: User = { username: 'kasir', fullName: 'Andi Kasir', role: 'kasir' };
      setCurrentUser(user);
      localStorage.setItem('pos_current_user', JSON.stringify(user));
      setActiveTab('kasir');
      return { success: true };
    } else if (u === 'logistic' && p === '123') {
      const user: User = { username: 'logistic', fullName: 'Budi Logistik', role: 'logistic' };
      setCurrentUser(user);
      localStorage.setItem('pos_current_user', JSON.stringify(user));
      setActiveTab('stok');
      return { success: true };
    } else if (u === 'admin' && p === '123') {
      const user: User = { username: 'admin', fullName: 'Citra Super Admin', role: 'admin' };
      setCurrentUser(user);
      localStorage.setItem('pos_current_user', JSON.stringify(user));
      setActiveTab('kasir');
      return { success: true };
    }

    return { success: false, error: 'Username atau Password salah! Akun demo: kasir/123, logistic/123, admin/123' };
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('pos_current_user');
  };

  // Load from local storage or generate mock data
  useEffect(() => {
    const savedIngredients = localStorage.getItem('pos_ingredients');
    const savedProducts = localStorage.getItem('pos_products');
    const savedSales = localStorage.getItem('pos_sales');
    const savedMovements = localStorage.getItem('pos_movements');

    if (savedIngredients && savedProducts && savedSales && savedMovements) {
      setIngredients(JSON.parse(savedIngredients));
      setProducts(JSON.parse(savedProducts));
      setSales(JSON.parse(savedSales));
      setMovements(JSON.parse(savedMovements));
    } else {
      // Seed with initial demo data
      const demoMock = generateMockSalesAndMovements();
      
      // Calculate real cost prices for initial products based on ingredient costs
      const seededProducts = INITIAL_PRODUCTS.map(p => {
        const costPrice = p.formula.reduce((sum, item) => {
          const ing = INITIAL_INGREDIENTS.find(i => i.id === item.ingredientId);
          return sum + (item.quantity * (ing ? ing.costPerUnit : 0));
        }, 0);
        return { ...p, costPrice: costPrice > 0 ? costPrice : p.costPrice };
      });

      setIngredients(INITIAL_INGREDIENTS);
      setProducts(seededProducts);
      setSales(demoMock.sales);
      setMovements(demoMock.movements);

      // Save immediately
      localStorage.setItem('pos_ingredients', JSON.stringify(INITIAL_INGREDIENTS));
      localStorage.setItem('pos_products', JSON.stringify(seededProducts));
      localStorage.setItem('pos_sales', JSON.stringify(demoMock.sales));
      localStorage.setItem('pos_movements', JSON.stringify(demoMock.movements));
    }
  }, []);

  // Save changes to local storage helper
  const saveState = (updatedIngredients: RawIngredient[], updatedProducts: Product[], updatedSales: Sale[], updatedMovements: StockMovement[]) => {
    localStorage.setItem('pos_ingredients', JSON.stringify(updatedIngredients));
    localStorage.setItem('pos_products', JSON.stringify(updatedProducts));
    localStorage.setItem('pos_sales', JSON.stringify(updatedSales));
    localStorage.setItem('pos_movements', JSON.stringify(updatedMovements));
  };

  const resetToDefaults = () => {
    const demoMock = generateMockSalesAndMovements();
    const seededProducts = INITIAL_PRODUCTS.map(p => {
      const costPrice = p.formula.reduce((sum, item) => {
        const ing = INITIAL_INGREDIENTS.find(i => i.id === item.ingredientId);
        return sum + (item.quantity * (ing ? ing.costPerUnit : 0));
      }, 0);
      return { ...p, costPrice: costPrice > 0 ? costPrice : p.costPrice };
    });

    setIngredients(INITIAL_INGREDIENTS);
    setProducts(seededProducts);
    setSales(demoMock.sales);
    setMovements(demoMock.movements);
    setCart([]);
    setActiveTab('kasir');

    saveState(INITIAL_INGREDIENTS, seededProducts, demoMock.sales, demoMock.movements);
  };

  // Calculate COGS based on actual formula and raw materials costs
  const calculateProductCost = (formula: { ingredientId: string; quantity: number }[]): number => {
    return formula.reduce((total, item) => {
      const ing = ingredients.find(i => i.id === item.ingredientId);
      return total + (item.quantity * (ing ? ing.costPerUnit : 0));
    }, 0);
  };

  // Ingredients CRUD
  const addIngredient = (ing: Omit<RawIngredient, 'id' | 'stock'> & { stock?: number }) => {
    const newIng: RawIngredient = {
      ...ing,
      id: `ing-${Date.now()}`,
      stock: ing.stock ?? 0
    };
    const updatedIngs = [...ingredients, newIng];
    setIngredients(updatedIngs);

    // After updating an ingredient, recalculate all product costPrices
    const updatedProds = products.map(p => ({
      ...p,
      costPrice: p.formula.reduce((sum, item) => {
        const matchingIng = updatedIngs.find(i => i.id === item.ingredientId);
        return sum + (item.quantity * (matchingIng ? matchingIng.costPerUnit : 0));
      }, 0)
    }));
    setProducts(updatedProds);

    // Create a log movement
    const newMovement: StockMovement = {
      id: `mov-${Date.now()}`,
      ingredientId: newIng.id,
      ingredientName: newIng.name,
      type: 'MASUK',
      quantity: newIng.stock,
      timestamp: new Date().toISOString(),
      notes: 'Bahan baru ditambahkan ke sistem'
    };
    const updatedMovements = [...movements, newMovement];
    setMovements(updatedMovements);

    saveState(updatedIngs, updatedProds, sales, updatedMovements);
  };

  const updateIngredient = (id: string, partial: Partial<RawIngredient>) => {
    const updatedIngs = ingredients.map(ing => {
      if (ing.id === id) {
        const afterUpdate = { ...ing, ...partial };
        return afterUpdate;
      }
      return ing;
    });
    setIngredients(updatedIngs);

    // If cost/prices change, update product COGS
    const updatedProds = products.map(p => ({
      ...p,
      costPrice: p.formula.reduce((sum, item) => {
        const matchingIng = updatedIngs.find(i => i.id === item.ingredientId);
        return sum + (item.quantity * (matchingIng ? matchingIng.costPerUnit : 0));
      }, 0)
    }));
    setProducts(updatedProds);

    // If stock changed manually, create a log movement
    let updatedMovements = movements;
    const original = ingredients.find(i => i.id === id);
    if (original && partial.stock !== undefined && partial.stock !== original.stock) {
      const diff = partial.stock - original.stock;
      updatedMovements = [
        ...movements,
        {
          id: `mov-${Date.now()}`,
          ingredientId: id,
          ingredientName: original.name,
          type: diff > 0 ? 'MASUK' : 'KELUAR',
          quantity: Math.abs(diff),
          timestamp: new Date().toISOString(),
          notes: 'Edit stok langsung dari tabel bahan baku'
        }
      ];
      setMovements(updatedMovements);
    }

    saveState(updatedIngs, updatedProds, sales, updatedMovements);
  };

  const deleteIngredient = (id: string) => {
    const updatedIngs = ingredients.filter(i => i.id !== id);
    setIngredients(updatedIngs);

    // Filter out deleted ingredient from formulas in products
    const updatedProds = products.map(p => {
      const filteredFormula = p.formula.filter(f => f.ingredientId !== id);
      return {
        ...p,
        formula: filteredFormula,
        costPrice: filteredFormula.reduce((sum, item) => {
          const matchingIng = updatedIngs.find(i => i.id === item.ingredientId);
          return sum + (item.quantity * (matchingIng ? matchingIng.costPerUnit : 0));
        }, 0)
      };
    });
    setProducts(updatedProds);

    saveState(updatedIngs, updatedProds, sales, movements);
  };

  // Products CRUD
  const addProduct = (prod: Omit<Product, 'id' | 'costPrice'>) => {
    const costPrice = prod.formula.reduce((sum, item) => {
      const ing = ingredients.find(i => i.id === item.ingredientId);
      return sum + (item.quantity * (ing ? ing.costPerUnit : 0));
    }, 0);

    const newProd: Product = {
      ...prod,
      id: `prod-${Date.now()}`,
      costPrice
    };

    const updatedProds = [...products, newProd];
    setProducts(updatedProds);
    saveState(ingredients, updatedProds, sales, movements);
  };

  const updateProduct = (id: string, partial: Partial<Product>) => {
    const updatedProds = products.map(prod => {
      if (prod.id === id) {
        const merged = { ...prod, ...partial };
        // Recalculate cost if formula or ingredients changed
        const costPrice = merged.formula.reduce((sum, item) => {
          const ing = ingredients.find(i => i.id === item.ingredientId);
          return sum + (item.quantity * (ing ? ing.costPerUnit : 0));
        }, 0);
        return { ...merged, costPrice };
      }
      return prod;
    });
    setProducts(updatedProds);
    saveState(ingredients, updatedProds, sales, movements);
  };

  const deleteProduct = (id: string) => {
    const updatedProds = products.filter(p => p.id !== id);
    setProducts(updatedProds);
    setCart(cart.filter(item => item.product.id !== id));
    saveState(ingredients, updatedProds, sales, movements);
  };

  // Cart Operations
  const addToCart = (product: Product) => {
    const existing = cart.find(item => item.product.id === product.id);
    if (existing) {
      setCart(cart.map(item =>
        item.product.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, { id: product.id, product, quantity: 1 }]);
    }
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter(item => item.product.id !== productId));
  };

  const updateCartQty = (productId: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart(cart.map(item =>
      item.product.id === productId ? { ...item, quantity: qty } : item
    ));
  };

  const clearCart = () => setCart([]);

  // Checkout (Payment & Automatic Formula Deductions)
  const checkout = (paymentMethod: 'Tunai' | 'QRIS' | 'Debit', cashPaid: number) => {
    if (cart.length === 0) {
      return { success: false, error: 'Keranjang belanja masih kosong.' };
    }

    // 1. Validation check for stock availability before completing checkouts
    // Let's count total ingredients needed for ALL cart entries
    const neededIngredients: Record<string, number> = {};
    
    for (const cartItem of cart) {
      const product = cartItem.product;
      for (const formulaItem of product.formula) {
        const totalQtyNeeded = formulaItem.quantity * cartItem.quantity;
        neededIngredients[formulaItem.ingredientId] = (neededIngredients[formulaItem.ingredientId] || 0) + totalQtyNeeded;
      }
    }

    const insufficientItems: string[] = [];
    for (const [ingId, qtyNeeded] of Object.entries(neededIngredients)) {
      const ing = ingredients.find(i => i.id === ingId);
      if (!ing) continue;
      if (ing.stock < qtyNeeded) {
        insufficientItems.push(`${ing.name} (Kurang ${Math.ceil(qtyNeeded - ing.stock)} ${ing.unit})`);
      }
    }

    if (insufficientItems.length > 0) {
      return {
        success: false,
        error: `Stok bahan baku tidak mencukupi untuk membuat pesanan:\n${insufficientItems.join(', ')}`
      };
    }

    // Calculate details
    let totalAmount = 0;
    let totalCost = 0;
    const saleItems: SaleItem[] = [];
    const newMovements: StockMovement[] = [];
    const saleId = `TX-${Date.now().toString().slice(-6)}`;
    const timestamp = new Date().toISOString();

    const updatedIngredients = [...ingredients];

    // 2. Reduce ingredients and prepare stock movements
    for (const cartItem of cart) {
      const p = cartItem.product;
      const qty = cartItem.quantity;
      const subtotal = p.price * qty;
      totalAmount += subtotal;
      totalCost += p.costPrice * qty;

      saleItems.push({
        productId: p.id,
        productName: p.name,
        quantity: qty,
        price: p.price,
        costPrice: p.costPrice,
        subtotal
      });

      // Reduce stock of each ingredient based on its formulas
      p.formula.forEach(formItem => {
        const ingIndex = updatedIngredients.findIndex(i => i.id === formItem.ingredientId);
        if (ingIndex !== -1) {
          const ing = updatedIngredients[ingIndex];
          const deductQuantity = formItem.quantity * qty;
          
          updatedIngredients[ingIndex] = {
            ...ing,
            stock: ing.stock - deductQuantity
          };

          // Append to new stock logs
          newMovements.push({
            id: `mov-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
            ingredientId: ing.id,
            ingredientName: ing.name,
            type: 'PENJUALAN',
            quantity: deductQuantity,
            timestamp,
            notes: `Penjualan ${saleId} (x${qty} ${p.name})`
          });
        }
      });
    }

    // Validate cash paid for Tunai
    if (paymentMethod === 'Tunai' && cashPaid < totalAmount) {
      return { success: false, error: 'Jumlah uang tunai yang diberikan kurang dari total belanja.' };
    }

    const change = paymentMethod === 'Tunai' ? cashPaid - totalAmount : 0;

    const newSale: Sale = {
      id: saleId,
      timestamp,
      items: saleItems,
      totalAmount,
      totalCost,
      profit: totalAmount - totalCost,
      cashPaid: paymentMethod === 'Tunai' ? cashPaid : totalAmount,
      change,
      paymentMethod
    };

    // Commit changes
    const finalSales = [...sales, newSale];
    const finalMovements = [...movements, ...newMovements];

    setIngredients(updatedIngredients);
    setSales(finalSales);
    setMovements(finalMovements);
    setCart([]); // Clear shopping basket

    saveState(updatedIngredients, products, finalSales, finalMovements);

    return { success: true, change };
  };

  // Stock Manual adjustments
  const addStockManual = (ingredientId: string, amount: number, notes?: string) => {
    const ing = ingredients.find(i => i.id === ingredientId);
    if (!ing) return;

    const updatedIngs = ingredients.map(i =>
      i.id === ingredientId ? { ...i, stock: i.stock + amount } : i
    );
    setIngredients(updatedIngs);

    const newMovement: StockMovement = {
      id: `mov-${Date.now()}`,
      ingredientId,
      ingredientName: ing.name,
      type: 'MASUK',
      quantity: amount,
      timestamp: new Date().toISOString(),
      notes: notes || 'Pemasukan stok gudang manual'
    };
    const updatedMovements = [...movements, newMovement];
    setMovements(updatedMovements);

    saveState(updatedIngs, products, sales, updatedMovements);
  };

  const adjustStockManual = (ingredientId: string, newStockLevel: number, notes?: string) => {
    const ing = ingredients.find(i => i.id === ingredientId);
    if (!ing) return;

    const difference = newStockLevel - ing.stock;
    if (difference === 0) return; // No change

    const updatedIngs = ingredients.map(i =>
      i.id === ingredientId ? { ...i, stock: newStockLevel } : i
    );
    setIngredients(updatedIngs);

    const newMovement: StockMovement = {
      id: `mov-${Date.now()}`,
      ingredientId,
      ingredientName: ing.name,
      type: difference > 0 ? 'MASUK' : 'KELUAR',
      quantity: Math.abs(difference),
      timestamp: new Date().toISOString(),
      notes: notes || `Penyesuaian stok Opname (Selisih: ${difference > 0 ? '+' : ''}${difference})`
    };
    const updatedMovements = [...movements, newMovement];
    setMovements(updatedMovements);

    saveState(updatedIngs, products, sales, updatedMovements);
  };

  const lowStockItems = ingredients.filter(ing => ing.stock <= ing.minStock);

  return (
    <POSContext.Provider value={{
      ingredients,
      products,
      sales,
      movements,
      cart,
      activeTab,
      setActiveTab,
      currentUser,
      login,
      logout,
      addIngredient,
      updateIngredient,
      deleteIngredient,
      addProduct,
      updateProduct,
      deleteProduct,
      addToCart,
      removeFromCart,
      updateCartQty,
      clearCart,
      checkout,
      addStockManual,
      adjustStockManual,
      calculateProductCost,
      resetToDefaults,
      lowStockItems
    }}>
      {children}
    </POSContext.Provider>
  );
}

export function usePOS() {
  const context = useContext(POSContext);
  if (!context) {
    throw new Error('usePOS must be used within a POSProvider');
  }
  return context;
}
