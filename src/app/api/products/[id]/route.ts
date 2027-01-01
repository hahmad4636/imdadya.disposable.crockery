import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { isDatabaseConfigured } from "@/lib/db-status";
import { requireAuthorizedOwner } from "@/lib/auth/owner";

const updateProductSchema = z.object({
  name: z.string().min(2).max(160).optional(),
  description: z.string().max(1000).optional(),
  image: z.string().min(1).optional(),
  category: z.string().min(2).optional(),
  material: z.string().min(1).optional(),
  size: z.string().min(1).optional(),
  retailPrice: z.number().int().positive().optional(),
  retailUnit: z.string().min(1).optional(),
  wholesalePrice: z.number().int().positive().optional(),
  wholesaleUnit: z.string().min(1).optional(),
  stockQty: z.number().int().min(0).optional(),
  stockDelta: z.number().int().optional(),
  stockReason: z.string().optional(),
  isActive: z.boolean().optional(),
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
    const parsed = updateProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid update payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const d = parsed.data;
    const nextQty =
      typeof d.stockDelta === "number"
        ? Math.max(0, existing.stockQty + d.stockDelta)
        : typeof d.stockQty === "number"
        ? Math.max(0, d.stockQty)
        : existing.stockQty;

    const updated = await prisma.$transaction(async (tx) => {
      const prod = await tx.product.update({
        where: { id },
        data: {
          ...(d.name !== undefined ? { name: d.name } : {}),
          ...(d.description !== undefined ? { description: d.description } : {}),
          ...(d.image !== undefined ? { imageUrl: d.image } : {}),
          ...(d.material !== undefined ? { material: d.material } : {}),
          ...(d.size !== undefined ? { size: d.size } : {}),
          ...(d.retailPrice !== undefined ? { retailPrice: d.retailPrice } : {}),
          ...(d.retailUnit !== undefined ? { retailUnit: d.retailUnit } : {}),
          ...(d.wholesalePrice !== undefined ? { wholesalePrice: d.wholesalePrice } : {}),
          ...(d.wholesaleUnit !== undefined ? { wholesaleUnit: d.wholesaleUnit } : {}),
          ...(d.isActive !== undefined ? { isActive: d.isActive } : {}),
          stockQty: nextQty,
        },
        include: { category: true },
      });

      if (nextQty !== existing.stockQty) {
        await tx.stockLog.create({
          data: {
            productId: id,
            previousQty: existing.stockQty,
            newQty: nextQty,
            changeQty: nextQty - existing.stockQty,
            reason: d.stockReason ?? "Manual admin stock adjustment",
          },
        });
      }

      return prod;
    });

    return NextResponse.json({
      product: {
        id: updated.id,
        sku: updated.sku,
        name: updated.name,
        category: updated.category.slug,
        categoryLabel: updated.category.name,
        image: updated.imageUrl,
        retailPrice: updated.retailPrice,
        retailUnit: updated.retailUnit,
        wholesalePrice: updated.wholesalePrice,
        wholesaleUnit: updated.wholesaleUnit,
        wholesaleMinCartons: updated.wholesaleMinCartons,
        stockQty: updated.stockQty,
        stockStatus:
          updated.stockQty <= updated.lowStockThreshold ? "low-stock" : "in-stock",
        material: updated.material,
        size: updated.size,
      },
    });
  } catch (error) {
    console.error("PATCH /api/products/[id] error:", error);
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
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
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/products/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete product" }, { status: 500 });
  }
}
