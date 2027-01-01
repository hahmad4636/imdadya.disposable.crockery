import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { isDatabaseConfigured } from "@/lib/db-status";
import { requireAuthorizedOwner } from "@/lib/auth/owner";
import { FEATURED_PRODUCTS } from "@/data/catalog";

const createProductSchema = z.object({
  sku: z.string().min(2).max(40),
  name: z.string().min(2).max(160),
  description: z.string().max(1000).optional(),
  category: z.string().min(2),
  categoryLabel: z.string().min(2).optional(),
  image: z.string().min(1).default("/images/disposable-plates.jpg"),
  material: z.string().min(1).default("Food-Grade Material"),
  size: z.string().min(1).default("Standard"),
  retailPrice: z.number().int().positive(),
  retailUnit: z.string().min(1).default("Pack of 50"),
  wholesalePrice: z.number().int().positive(),
  wholesaleUnit: z.string().min(1).default("Carton of 500"),
  wholesaleMinCartons: z.number().int().positive().default(2),
  stockQty: z.number().int().min(0).default(0),
  badge: z.string().optional(),
  isFeatured: z.boolean().optional().default(false),
});

export async function GET(req: NextRequest) {
  const category = req.nextUrl.searchParams.get("category");
  const q = req.nextUrl.searchParams.get("q")?.trim().toLowerCase();

  if (!isDatabaseConfigured()) {
    const data = FEATURED_PRODUCTS.filter((p) => {
      if (category && category !== "all" && p.category !== category) return false;
      if (q) {
        return (
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q)
        );
      }
      return true;
    });
    return NextResponse.json({ mode: "demo", products: data });
  }

  try {
    const rows = await prisma.product.findMany({
      where: {
        isActive: true,
        ...(category && category !== "all" ? { category: { slug: category } } : {}),
        ...(q
          ? {
              OR: [
                { name: { contains: q, mode: "insensitive" } },
                { sku: { contains: q, mode: "insensitive" } },
                { material: { contains: q, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include: { category: true },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    });

    const products = rows.map((p) => ({
      id: p.id,
      sku: p.sku,
      name: p.name,
      description: p.description,
      category: p.category.slug,
      categoryLabel: p.category.name,
      image: p.imageUrl,
      retailPrice: p.retailPrice,
      retailUnit: p.retailUnit,
      wholesalePrice: p.wholesalePrice,
      wholesaleUnit: p.wholesaleUnit,
      wholesaleMinCartons: p.wholesaleMinCartons,
      stockQty: p.stockQty,
      stockStatus: p.stockQty <= p.lowStockThreshold ? "low-stock" : "in-stock",
      badge: p.badge ?? undefined,
      isFeatured: p.isFeatured,
      material: p.material,
      size: p.size,
    }));

    return NextResponse.json({ mode: "live", products });
  } catch (error) {
    console.error("GET /api/products error:", error);
    return NextResponse.json({ error: "Failed to load products" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { errorResponse } = await requireAuthorizedOwner();
  if (errorResponse) return errorResponse;

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database not configured. Add DATABASE_URL to .env first." },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const parsed = createProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid product data", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const cat = await prisma.category.findUnique({ where: { slug: d.category } });
    if (!cat) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    const slug = `${d.sku.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString(36)}`;
    const created = await prisma.product.create({
      data: {
        sku: d.sku.toUpperCase(),
        slug,
        name: d.name,
        description:
          d.description?.trim() || `Food-grade ${d.name} (${d.material}, ${d.size}).`,
        imageUrl: d.image,
        material: d.material,
        size: d.size,
        retailPrice: d.retailPrice,
        retailUnit: d.retailUnit,
        wholesalePrice: d.wholesalePrice,
        wholesaleUnit: d.wholesaleUnit,
        wholesaleMinCartons: d.wholesaleMinCartons,
        stockQty: d.stockQty,
        badge: d.badge ?? null,
        isFeatured: d.isFeatured,
        categoryId: cat.id,
      },
      include: { category: true },
    });

    return NextResponse.json(
      {
        product: {
          id: created.id,
          sku: created.sku,
          name: created.name,
          category: created.category.slug,
          categoryLabel: created.category.name,
          image: created.imageUrl,
          retailPrice: created.retailPrice,
          retailUnit: created.retailUnit,
          wholesalePrice: created.wholesalePrice,
          wholesaleUnit: created.wholesaleUnit,
          wholesaleMinCartons: created.wholesaleMinCartons,
          stockQty: created.stockQty,
          stockStatus:
            created.stockQty <= created.lowStockThreshold ? "low-stock" : "in-stock",
          badge: created.badge ?? undefined,
          isFeatured: created.isFeatured,
          material: created.material,
          size: created.size,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/products error:", error);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
