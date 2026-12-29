import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isDatabaseConfigured, isSupabaseConfigured } from "@/lib/db-status";

export async function GET() {
  const dbConfigured = isDatabaseConfigured();
  const supabaseConfigured = isSupabaseConfigured();

  if (!dbConfigured) {
    return NextResponse.json({
      connected: false,
      mode: "demo",
      supabaseConfigured,
      databaseConfigured: false,
      message:
        "Database is not configured yet. Copy .env.example to .env with your Supabase PostgreSQL URL and run prisma db push.",
    });
  }

  try {
    await prisma.$queryRaw`SELECT 1`;
    const [products, orders, customers] = await Promise.all([
      prisma.product.count(),
      prisma.order.count(),
      prisma.user.count(),
    ]);

    return NextResponse.json({
      connected: true,
      mode: "live",
      supabaseConfigured,
      databaseConfigured: true,
      counts: { products, orders, customers },
    });
  } catch (error) {
    console.error("Health check database error:", error);
    return NextResponse.json(
      {
        connected: false,
        mode: "error",
        supabaseConfigured,
        databaseConfigured: true,
        message: "Failed to connect to PostgreSQL database. Verify DATABASE_URL in .env.",
      },
      { status: 503 }
    );
  }
}
