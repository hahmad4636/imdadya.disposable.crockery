import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { OrderStatus, PaymentStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { isDatabaseConfigured } from "@/lib/db-status";
import { requireAuthorizedOwner } from "@/lib/auth/owner";

const updateOrderSchema = z.object({
  status: z
    .enum([
      "Pending",
      "Confirmed",
      "Processing",
      "Dispatched",
      "Delivered",
      "Cancelled",
    ])
    .optional(),
  paymentStatus: z.enum(["Paid", "Unpaid"]).optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAuthorizedOwner();
  if (errorResponse) return errorResponse;

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database not configured" },
      { status: 503 }
    );
  }

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid update payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const updated = await prisma.order.update({
      where: { id },
      data: {
        ...(d.status
          ? { status: d.status.toUpperCase() as OrderStatus }
          : {}),
        ...(d.paymentStatus
          ? {
              paymentStatus:
                d.paymentStatus === "Paid"
                  ? PaymentStatus.PAID
                  : PaymentStatus.UNPAID,
            }
          : {}),
      },
    });

    if (d.paymentStatus) {
      await prisma.invoice.updateMany({
        where: { orderId: id },
        data: {
          paymentStatus:
            d.paymentStatus === "Paid"
              ? PaymentStatus.PAID
              : PaymentStatus.UNPAID,
        },
      });
    }

    return NextResponse.json({ ok: true, id: updated.id });
  } catch (error) {
    console.error("PATCH /api/orders/[id] error:", error);
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
  }
}
