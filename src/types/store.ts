import type { Product } from "@/data/catalog";
import type { PricingMode } from "@/components/ProductCard";

export type OrderStatus =
  | "Pending"
  | "Confirmed"
  | "Processing"
  | "Dispatched"
  | "Delivered"
  | "Cancelled";

export type PaymentMethod = "COD" | "Bank Transfer" | "JazzCash" | "EasyPaisa";
export type PaymentStatus = "Unpaid" | "Paid";

export interface StoreUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  businessName?: string;
  city: string;
  address: string;
  role: "customer" | "admin";
  totalOrders: number;
  totalSpent: number;
  joinedAt: string;
}

export interface StoreOrderItem {
  productId: string;
  sku: string;
  name: string;
  mode: PricingMode;
  unitLabel: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface StoreOrder {
  id: string;
  orderNumber: string;
  invoiceNumber: string;
  createdAt: string;
  customerId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  businessName?: string;
  city: string;
  shippingAddress: string;
  notes?: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  items: StoreOrderItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  totalAmount: number;
}

export interface PersistedCartItem {
  key: string;
  product: Product;
  mode: PricingMode;
  quantity: number;
}
