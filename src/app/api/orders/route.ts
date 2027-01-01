import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { PaymentMethod, PricingTier } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { isDatabaseConfigured } from "@/lib/db-status";
import { requireAuthorizedOwner } from "@/lib/auth/owner";
import { SEED_ORDERS } from "@/data/seed";
import { FREE_DELIVERY_THRESHOLD } from "@/lib/format";

const createOrderSchema = z.object({
  customerName: z.string().min(2).max(120),
  customerEmail: z.string().email(),
  customerPhone: z.string().min(7).max(30),
  businessName: z.string().max(120).optional(),
  city: z.string().min(2).max(80),
  shippingAddress: z.string().min(5).max(300),
  notes: z.string().max(400).optional(),
  paymentMethod: z.enum(["COD", "Bank Transfer", "JazzCash", "EasyPaisa"]),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        sku: z.string().min(1),
        name: z.string().min(1),
        mode: z.enum(["retail", "wholesale"]),
        unitLabel: z.string().min(1),
        unitPrice: z.number().int().positive(),
        quantity: z.number().int().positive(),
      })
    )
    .min(1),
});

function toDbPaymentMethod(m: string): PaymentMethod {
  switch (m) {
    case "Bank Transfer":
      return PaymentMethod.BANK_TRANSFER;
    case "JazzCash":
      return PaymentMethod.JAZZCASH;
    case "EasyPaisa":
      return PaymentMethod.EASYPAISA;
    default:
      return PaymentMethod.COD;
  }
}

export async function GET() {
  const { errorResponse } = await requireAuthorizedOwner();
  if (errorResponse) return errorResponse;

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ mode: "demo", orders: SEED_ORDERS });
  }

  try {
    const rows = await prisma.order.findMany({
      include: { items: true, invoice: true },
      orderBy: { createdAt: "desc" },
    });

    const orders = rows.map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      invoiceNumber: o.invoice?.invoiceNumber ?? `INV-${o.orderNumber.slice(3)}`,
      createdAt: o.createdAt.toISOString(),
      customerId: o.userId ?? undefined,
      customerName: o.customerName,
      customerEmail: o.customerEmail,
      customerPhone: o.customerPhone,
      businessName: o.businessName ?? undefined,
      city: o.city,
      shippingAddress: o.shippingAddress,
      notes: o.notes ?? undefined,
      paymentMethod:
        o.paymentMethod === "BANK_TRANSFER"
          ? "Bank Transfer"
          : o.paymentMethod === "JAZZCASH"
          ? "JazzCash"
          : o.paymentMethod === "EASYPAISA"
          ? "EasyPaisa"
          : "COD",
      paymentStatus: o.paymentStatus === "PAID" ? "Paid" : "Unpaid",
      status:
        o.status.charAt(0) + o.status.slice(1).toLowerCase(),
      items: o.items.map((i) => ({
        productId: i.productId ?? i.sku,
        sku: i.sku,
        name: i.name,
        mode: i.tier === "WHOLESALE" ? "wholesale" : "retail",
        unitLabel: i.unitLabel,
        unitPrice: i.unitPrice,
        quantity: i.quantity,
        lineTotal: i.lineTotal,
      })),
      subtotal: o.subtotal,
      deliveryFee: o.deliveryFee,
      discount: o.discount,
      totalAmount: o.totalAmount,
    }));

    return NextResponse.json({ mode: "live", orders });
  } catch (error) {
    console.error("GET /api/orders error:", error);
    return NextResponse.json({ error: "Failed to load orders" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database not configured. Add DATABASE_URL to .env first." },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid order data", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const subtotal = d.items.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0
    );
    const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : 250;
    const discount = subtotal >= 15000 ? Math.round(subtotal * 0.05) : 0;
    const totalAmount = subtotal + deliveryFee - discount;

    const seq = `${Date.now().toString().slice(-6)}`;
    const orderNumber = `IC-2026-${seq}`;
    const invoiceNumber = `INV-2026-${seq}`;

    const created = await prisma.$transaction(async (tx) => {
      const user = await tx.user.upsert({
        where: { email: d.customerEmail.toLowerCase() },
        update: {
          name: d.customerName,
          phone: d.customerPhone,
          city: d.city,
          address: d.shippingAddress,
          ...(d.businessName ? { businessName: d.businessName } : {}),
        },
        create: {
          email: d.customerEmail.toLowerCase(),
          name: d.customerName,
          phone: d.customerPhone,
          city: d.city,
          address: d.shippingAddress,
          businessName: d.businessName ?? null,
        },
      });

      const order = await tx.order.create({
        data: {
          orderNumber,
          userId: user.id,
          customerName: d.customerName,
          customerEmail: d.customerEmail.toLowerCase(),
          customerPhone: d.customerPhone,
          businessName: d.businessName ?? null,
          city: d.city,
          shippingAddress: d.shippingAddress,
          notes: d.notes ?? null,
          paymentMethod: toDbPaymentMethod(d.paymentMethod),
          subtotal,
          deliveryFee,
          discount,
          totalAmount,
          items: {
            create: d.items.map((item) => ({
              sku: item.sku,
              name: item.name,
              tier:
                item.mode === "wholesale"
                  ? PricingTier.WHOLESALE
                  : PricingTier.RETAIL,
              unitLabel: item.unitLabel,
              unitPrice: item.unitPrice,
              quantity: item.quantity,
              lineTotal: item.unitPrice * item.quantity,
            })),
          },
          invoice: {
            create: {
              invoiceNumber,
              subtotal,
              deliveryFee,
              discount,
              taxAmount: 0,
              grandTotal: totalAmount,
            },
          },
        },
        include: { items: true, invoice: true },
      });

      // Deduct stock by SKU if product exists
      for (const item of d.items) {
        const prod = await tx.product.findUnique({ where: { sku: item.sku } });
        if (!prod) continue;
        const nextQty = Math.max(0, prod.stockQty - item.quantity);
        await tx.product.update({
          where: { id: prod.id },
          data: { stockQty: nextQty },
        });
        await tx.stockLog.create({
          data: {
            productId: prod.id,
            previousQty: prod.stockQty,
            newQty: nextQty,
            changeQty: nextQty - prod.stockQty,
            reason: `Order ${orderNumber}`,
          },
        });
      }

      return order;
    });

    return NextResponse.json(
      {
        order: {
          id: created.id,
          orderNumber: created.orderNumber,
          invoiceNumber: created.invoice?.invoiceNumber ?? invoiceNumber,
          totalAmount: created.totalAmount,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/orders error:", error);
    return NextResponse.json({ error: "Failed to place order" }, { status: 500 });
  }
}
