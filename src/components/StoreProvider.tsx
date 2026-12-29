"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { FEATURED_PRODUCTS, type Product } from "@/data/catalog";
import { SEED_CUSTOMERS, SEED_ORDERS } from "@/data/seed";
import type { PricingMode } from "@/components/ProductCard";
import type {
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  PersistedCartItem,
  StoreOrder,
  StoreUser,
} from "@/types/store";
import { FREE_DELIVERY_THRESHOLD } from "@/lib/format";
import CartDrawer from "@/components/CartDrawer";

const STORAGE_KEYS = {
  products: "ic_products_v1",
  cart: "ic_cart_v1",
  orders: "ic_orders_v1",
  customers: "ic_customers_v1",
  user: "ic_current_user_v1",
};

interface PlaceOrderInput {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  businessName?: string;
  city: string;
  shippingAddress: string;
  notes?: string;
  paymentMethod: PaymentMethod;
}

interface StoreContextValue {
  products: Product[];
  cartItems: PersistedCartItem[];
  cartCount: number;
  cartSubtotal: number;
  orders: StoreOrder[];
  customers: StoreUser[];
  currentUser: StoreUser | null;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  setCartOpen: (open: boolean) => void;
  addToCart: (product: Product, mode: PricingMode, qty?: number) => void;
  updateCartQty: (key: string, delta: number) => void;
  removeCartItem: (key: string) => void;
  clearCart: () => void;
  placeOrder: (input: PlaceOrderInput) => StoreOrder;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  updatePaymentStatus: (orderId: string, paymentStatus: PaymentStatus) => void;
  addProduct: (product: Omit<Product, "id" | "stockStatus">) => void;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  adjustStock: (id: string, delta: number) => void;
  login: (email: string) => { ok: boolean; error?: string };
  signup: (data: {
    name: string;
    email: string;
    phone: string;
    city: string;
    businessName?: string;
  }) => { ok: boolean; error?: string };
  logout: () => void;
  showToast: (msg: string) => void;
  dbConnected: boolean;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [products, setProducts] = useState<Product[]>(FEATURED_PRODUCTS);
  const [cartItems, setCartItems] = useState<PersistedCartItem[]>([]);
  const [orders, setOrders] = useState<StoreOrder[]>(SEED_ORDERS);
  const [customers, setCustomers] = useState<StoreUser[]>(SEED_CUSTOMERS);
  const [currentUser, setCurrentUser] = useState<StoreUser | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [dbConnected, setDbConnected] = useState(false);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      setProducts(safeRead(STORAGE_KEYS.products, FEATURED_PRODUCTS));
      setCartItems(safeRead(STORAGE_KEYS.cart, []));
      setOrders(safeRead(STORAGE_KEYS.orders, SEED_ORDERS));
      setCustomers(safeRead(STORAGE_KEYS.customers, SEED_CUSTOMERS));
      setCurrentUser(safeRead<StoreUser | null>(STORAGE_KEYS.user, null));
      setHydrated(true);
    });

    // Auto-detect live PostgreSQL database via /api/health
    fetch("/api/health")
      .then((res) => res.json())
      .then(async (health) => {
        if (health?.connected) {
          setDbConnected(true);
          const [pRes, oRes, cRes] = await Promise.all([
            fetch("/api/products"),
            fetch("/api/orders"),
            fetch("/api/customers"),
          ]);
          const [pJson, oJson, cJson] = await Promise.all([
            pRes.json(),
            oRes.json(),
            cRes.json(),
          ]);
          if (Array.isArray(pJson?.products) && pJson.products.length > 0) {
            setProducts(pJson.products);
          }
          if (Array.isArray(oJson?.orders)) {
            setOrders(oJson.orders);
          }
          if (Array.isArray(cJson?.customers)) {
            setCustomers(cJson.customers);
          }
        }
      })
      .catch(() => {
        // Stay in localStorage demo mode silently
      });

    return () => window.cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
  }, [products, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cartItems));
  }, [cartItems, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
  }, [orders, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEYS.customers, JSON.stringify(customers));
  }, [customers, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(currentUser));
  }, [currentUser, hydrated]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const cartSubtotal = useMemo(
    () =>
      cartItems.reduce((sum, item) => {
        const unit =
          item.mode === "wholesale"
            ? item.product.wholesalePrice
            : item.product.retailPrice;
        return sum + unit * item.quantity;
      }, 0),
    [cartItems]
  );

  const addToCart = (product: Product, mode: PricingMode, qty = 1) => {
    const key = `${product.id}:${mode}`;
    setCartItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, quantity: i.quantity + qty } : i
        );
      }
      return [...prev, { key, product, mode, quantity: qty }];
    });
    showToast(
      `Added ${product.name} (${mode === "wholesale" ? "Carton" : "Pack"})`
    );
  };

  const updateCartQty = (key: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeCartItem = (key: string) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  };

  const clearCart = () => setCartItems([]);

  const placeOrder = (input: PlaceOrderInput): StoreOrder => {
    const seq = 1005 + orders.length;
    const orderNumber = `IC-2026-${seq}`;
    const invoiceNumber = `INV-2026-${seq}`;
    const id = `ord-${seq}-${Date.now().toString(36)}`;

    const items = cartItems.map((ci) => {
      const unitPrice =
        ci.mode === "wholesale"
          ? ci.product.wholesalePrice
          : ci.product.retailPrice;
      const unitLabel =
        ci.mode === "wholesale"
          ? ci.product.wholesaleUnit
          : ci.product.retailUnit;
      return {
        productId: ci.product.id,
        sku: ci.product.sku,
        name: ci.product.name,
        mode: ci.mode,
        unitLabel,
        unitPrice,
        quantity: ci.quantity,
        lineTotal: unitPrice * ci.quantity,
      };
    });

    const subtotal = items.reduce((s, i) => s + i.lineTotal, 0);
    const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : 250;
    const discount = subtotal >= 15000 ? Math.round(subtotal * 0.05) : 0;
    const totalAmount = subtotal + deliveryFee - discount;

    const newOrder: StoreOrder = {
      id,
      orderNumber,
      invoiceNumber,
      createdAt: new Date().toISOString(),
      customerId: currentUser?.id,
      customerName: input.customerName,
      customerEmail: input.customerEmail,
      customerPhone: input.customerPhone,
      businessName: input.businessName,
      city: input.city,
      shippingAddress: input.shippingAddress,
      notes: input.notes,
      paymentMethod: input.paymentMethod,
      paymentStatus: "Unpaid",
      status: "Pending",
      items,
      subtotal,
      deliveryFee,
      discount,
      totalAmount,
    };

    setOrders((prev) => [newOrder, ...prev]);

    if (dbConnected) {
      fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...input,
          items: items.map(({ productId, sku, name, mode, unitLabel, unitPrice, quantity }) => ({
            productId,
            sku,
            name,
            mode,
            unitLabel,
            unitPrice,
            quantity,
          })),
        }),
      }).catch(() => {});
    }

    // Deduct stock automatically
    setProducts((prev) =>
      prev.map((prod) => {
        const ordered = items
          .filter((i) => i.productId === prod.id)
          .reduce((s, i) => s + i.quantity, 0);
        if (!ordered) return prod;
        const nextQty = Math.max(0, prod.stockQty - ordered);
        return {
          ...prod,
          stockQty: nextQty,
          stockStatus: nextQty <= 25 ? "low-stock" : "in-stock",
        };
      })
    );

    // Upsert customer summary
    setCustomers((prev) => {
      const existing = prev.find(
        (c) => c.email.toLowerCase() === input.customerEmail.toLowerCase()
      );
      if (existing) {
        return prev.map((c) =>
          c.id === existing.id
            ? {
                ...c,
                totalOrders: c.totalOrders + 1,
                totalSpent: c.totalSpent + totalAmount,
              }
            : c
        );
      }
      return [
        {
          id: `cust-${Date.now().toString(36)}`,
          name: input.customerName,
          email: input.customerEmail,
          phone: input.customerPhone,
          businessName: input.businessName,
          city: input.city,
          address: input.shippingAddress,
          role: "customer",
          totalOrders: 1,
          totalSpent: totalAmount,
          joinedAt: new Date().toISOString().slice(0, 10),
        },
        ...prev,
      ];
    });

    setCartItems([]);
    showToast(`Order ${orderNumber} placed successfully!`);
    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
    if (dbConnected) {
      fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      }).catch(() => {});
    }
    showToast(`Order status updated to ${status}`);
  };

  const updatePaymentStatus = (orderId: string, paymentStatus: PaymentStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, paymentStatus } : o))
    );
    if (dbConnected) {
      fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentStatus }),
      }).catch(() => {});
    }
    showToast(`Payment marked as ${paymentStatus}`);
  };

  const addProduct = (input: Omit<Product, "id" | "stockStatus">) => {
    const newProduct: Product = {
      ...input,
      id: `p-${Date.now().toString(36)}`,
      stockStatus: input.stockQty <= 25 ? "low-stock" : "in-stock",
    };
    setProducts((prev) => [newProduct, ...prev]);
    if (dbConnected) {
      fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      }).catch(() => {});
    }
    showToast(`Added product: ${newProduct.name}`);
  };

  const updateProduct = (id: string, patch: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const merged = { ...p, ...patch };
        merged.stockStatus = merged.stockQty <= 25 ? "low-stock" : "in-stock";
        return merged;
      })
    );
    if (dbConnected) {
      fetch(`/api/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      }).catch(() => {});
    }
    showToast("Product updated");
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    if (dbConnected) {
      fetch(`/api/products/${id}`, { method: "DELETE" }).catch(() => {});
    }
    showToast("Product removed");
  };

  const adjustStock = (id: string, delta: number) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const nextQty = Math.max(0, p.stockQty + delta);
        return {
          ...p,
          stockQty: nextQty,
          stockStatus: nextQty <= 25 ? "low-stock" : "in-stock",
        };
      })
    );
    if (dbConnected) {
      fetch(`/api/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stockDelta: delta }),
      }).catch(() => {});
    }
  };

  const login = (email: string) => {
    const normalized = email.trim().toLowerCase();
    const found = customers.find((c) => c.email.toLowerCase() === normalized);
    if (!found) {
      return {
        ok: false,
        error:
          "Account not found. Try tariq@royalmehfil.pk, admin@imdadiyacenter.pk, or sign up.",
      };
    }
    setCurrentUser(found);
    showToast(`Welcome back, ${found.name}!`);
    return { ok: true };
  };

  const signup = (data: {
    name: string;
    email: string;
    phone: string;
    city: string;
    businessName?: string;
  }) => {
    const normalized = data.email.trim().toLowerCase();
    if (customers.some((c) => c.email.toLowerCase() === normalized)) {
      return { ok: false, error: "An account with this email already exists." };
    }
    const newUser: StoreUser = {
      id: `cust-${Date.now().toString(36)}`,
      name: data.name.trim(),
      email: normalized,
      phone: data.phone.trim(),
      businessName: data.businessName?.trim() || undefined,
      city: data.city,
      address: "",
      role: "customer",
      totalOrders: 0,
      totalSpent: 0,
      joinedAt: new Date().toISOString().slice(0, 10),
    };
    setCustomers((prev) => [newUser, ...prev]);
    setCurrentUser(newUser);
    showToast(`Account created! Welcome, ${newUser.name}`);
    return { ok: true };
  };

  const logout = () => {
    setCurrentUser(null);
    showToast("Signed out");
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        cartItems,
        cartCount,
        cartSubtotal,
        orders,
        customers,
        currentUser,
        searchQuery,
        setSearchQuery,
        setCartOpen,
        addToCart,
        updateCartQty,
        removeCartItem,
        clearCart,
        placeOrder,
        updateOrderStatus,
        updatePaymentStatus,
        addProduct,
        updateProduct,
        deleteProduct,
        adjustStock,
        login,
        signup,
        logout,
        showToast,
        dbConnected,
      }}
    >
      {children}
      <CartDrawer
        open={cartOpen}
        items={cartItems}
        onClose={() => setCartOpen(false)}
        onUpdateQty={updateCartQty}
        onRemoveItem={removeCartItem}
        onClearCart={clearCart}
      />
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-5 z-50 max-w-sm rounded-xl bg-on-background text-surface px-4 py-3 text-sm font-medium shadow-lg flex items-center gap-2.5 print:hidden"
        >
          <CheckCircle2 className="w-4 h-4 text-primary-container shrink-0" />
          <span className="truncate">{toastMessage}</span>
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside <StoreProvider>");
  }
  return ctx;
}
