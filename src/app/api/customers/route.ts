import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isDatabaseConfigured } from "@/lib/db-status";
import { requireAuthorizedOwner } from "@/lib/auth/owner";
import { SEED_CUSTOMERS } from "@/data/seed";

export async function GET() {
  const { errorResponse } = await requireAuthorizedOwner();
  if (errorResponse) return errorResponse;

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ mode: "demo", customers: SEED_CUSTOMERS });
  }

  try {
    const users = await prisma.user.findMany({
      include: { orders: { select: { totalAmount: true } } },
      orderBy: { createdAt: "desc" },
    });

    const customers = users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone ?? "",
      businessName: u.businessName ?? undefined,
      city: u.city ?? "Lahore",
      address: u.address ?? "",
      role: u.role === "ADMIN" ? "admin" : "customer",
      totalOrders: u.orders.length,
      totalSpent: u.orders.reduce((s, o) => s + o.totalAmount, 0),
      joinedAt: u.createdAt.toISOString().slice(0, 10),
    }));

    return NextResponse.json({ mode: "live", customers });
  } catch (error) {
    console.error("GET /api/customers error:", error);
    return NextResponse.json(
      { error: "Failed to load customers" },
      { status: 500 }
    );
  }
}
