import { PrismaClient, OrderStatus, PaymentMethod, PaymentStatus, PricingTier, UserRole } from "@prisma/client";
import { CATEGORIES, FEATURED_PRODUCTS } from "../src/data/catalog";
import { SEED_CUSTOMERS, SEED_ORDERS } from "../src/data/seed";

const prisma = new PrismaClient();

function mapOrderStatus(status: string): OrderStatus {
  const map: Record<string, OrderStatus> = {
    Pending: OrderStatus.PENDING,
    Confirmed: OrderStatus.CONFIRMED,
    Processing: OrderStatus.PROCESSING,
    Dispatched: OrderStatus.DISPATCHED,
    Delivered: OrderStatus.DELIVERED,
    Cancelled: OrderStatus.CANCELLED,
  };
  return map[status] ?? OrderStatus.PENDING;
}

function mapPaymentMethod(method: string): PaymentMethod {
  const map: Record<string, PaymentMethod> = {
    COD: PaymentMethod.COD,
    "Bank Transfer": PaymentMethod.BANK_TRANSFER,
    JazzCash: PaymentMethod.JAZZCASH,
    EasyPaisa: PaymentMethod.EASYPAISA,
  };
  return map[method] ?? PaymentMethod.COD;
}

function mapPaymentStatus(status: string): PaymentStatus {
  return status === "Paid" ? PaymentStatus.PAID : PaymentStatus.UNPAID;
}

async function main() {
  console.log("Seeding Imdadiya Center Disposable Crockery database...");

  // 1. Seed Categories
  const categoryMap = new Map<string, string>();
  for (let i = 0; i < CATEGORIES.length; i++) {
    const c = CATEGORIES[i];
    const saved = await prisma.category.upsert({
      where: { slug: c.slug },
      update: {
        name: c.name,
        description: c.shortDesc,
        imageUrl: c.image,
        sortOrder: i,
      },
      create: {
        slug: c.slug,
        name: c.name,
        description: c.shortDesc,
        imageUrl: c.image,
        sortOrder: i,
      },
    });
    categoryMap.set(c.slug, saved.id);
  }

  // 2. Seed Products
  const productMap = new Map<string, string>();
  for (const p of FEATURED_PRODUCTS) {
    const categoryId = categoryMap.get(p.category);
    if (!categoryId) continue;

    const saved = await prisma.product.upsert({
      where: { sku: p.sku },
      update: {
        name: p.name,
        imageUrl: p.image,
        material: p.material,
        size: p.size,
        retailPrice: p.retailPrice,
        retailUnit: p.retailUnit,
        wholesalePrice: p.wholesalePrice,
        wholesaleUnit: p.wholesaleUnit,
        wholesaleMinCartons: p.wholesaleMinCartons,
        stockQty: p.stockQty,
        badge: p.badge ?? null,
        isFeatured: Boolean(p.isFeatured),
        categoryId,
      },
      create: {
        sku: p.sku,
        slug: p.id,
        name: p.name,
        description: `Commercial food-grade ${p.name.toLowerCase()} made from ${p.material.toLowerCase()}. Hygienically packed for restaurants, catering, offices, and households across Pakistan.`,
        imageUrl: p.image,
        material: p.material,
        size: p.size,
        retailPrice: p.retailPrice,
        retailUnit: p.retailUnit,
        wholesalePrice: p.wholesalePrice,
        wholesaleUnit: p.wholesaleUnit,
        wholesaleMinCartons: p.wholesaleMinCartons,
        stockQty: p.stockQty,
        badge: p.badge ?? null,
        isFeatured: Boolean(p.isFeatured),
        categoryId,
      },
    });
    productMap.set(p.id, saved.id);
  }

  // 3. Seed Users / Customers
  const userMap = new Map<string, string>();
  for (const u of SEED_CUSTOMERS) {
    const saved = await prisma.user.upsert({
      where: { email: u.email },
      update: {
        name: u.name,
        phone: u.phone,
        businessName: u.businessName ?? null,
        city: u.city,
        address: u.address,
        role: u.role === "admin" ? UserRole.ADMIN : UserRole.CUSTOMER,
      },
      create: {
        email: u.email,
        name: u.name,
        phone: u.phone,
        businessName: u.businessName ?? null,
        city: u.city,
        address: u.address,
        role: u.role === "admin" ? UserRole.ADMIN : UserRole.CUSTOMER,
      },
    });
    userMap.set(u.id, saved.id);
  }

  // 4. Seed Sample Orders + Invoices
  for (const o of SEED_ORDERS) {
    const existing = await prisma.order.findUnique({
      where: { orderNumber: o.orderNumber },
    });
    if (existing) continue;

    await prisma.order.create({
      data: {
        orderNumber: o.orderNumber,
        customerName: o.customerName,
        customerEmail: o.customerEmail,
        customerPhone: o.customerPhone,
        businessName: o.businessName ?? null,
        city: o.city,
        shippingAddress: o.shippingAddress,
        notes: o.notes ?? null,
        status: mapOrderStatus(o.status),
        paymentMethod: mapPaymentMethod(o.paymentMethod),
        paymentStatus: mapPaymentStatus(o.paymentStatus),
        subtotal: o.subtotal,
        deliveryFee: o.deliveryFee,
        discount: o.discount,
        totalAmount: o.totalAmount,
        userId: o.customerId ? userMap.get(o.customerId) ?? null : null,
        items: {
          create: o.items.map((item) => ({
            sku: item.sku,
            name: item.name,
            tier: item.mode === "wholesale" ? PricingTier.WHOLESALE : PricingTier.RETAIL,
            unitLabel: item.unitLabel,
            unitPrice: item.unitPrice,
            quantity: item.quantity,
            lineTotal: item.lineTotal,
            productId: productMap.get(item.productId) ?? null,
          })),
        },
        invoice: {
          create: {
            invoiceNumber: o.invoiceNumber,
            subtotal: o.subtotal,
            deliveryFee: o.deliveryFee,
            discount: o.discount,
            taxAmount: 0,
            grandTotal: o.totalAmount,
            paymentStatus: mapPaymentStatus(o.paymentStatus),
          },
        },
      },
    });
  }

  console.log("Seeding complete!");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
