import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAuthorizedOwner } from "@/lib/auth/owner";
import {
  createAdminSupabaseClient,
  isServiceRoleConfigured,
} from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const categorySchema = z.object({
  slug: z.string().min(2).max(60).optional(),
  name: z.string().min(2).max(100),
  shortDesc: z.string().min(2).max(200),
  image: z.string().min(1).default("/images/disposable-plates.jpg"),
});

export async function GET() {
  const client = isServiceRoleConfigured()
    ? createAdminSupabaseClient()
    : await createServerSupabaseClient();

  const { data, error } = await client
    .from("Category")
    .select("id, slug, name, description, imageUrl, sortOrder")
    .order("sortOrder", { ascending: true });

  if (error) {
    return NextResponse.json({ error: "Failed to load categories" }, { status: 500 });
  }

  return NextResponse.json({
    categories: (data ?? []).map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      shortDesc: c.description,
      image: c.imageUrl,
    })),
  });
}

export async function POST(req: NextRequest) {
  const { errorResponse } = await requireAuthorizedOwner();
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const parsed = categorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid category data." },
        { status: 400 }
      );
    }

    const slug = (
      parsed.data.slug ||
      parsed.data.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
    ).slice(0, 60);

    const client = isServiceRoleConfigured()
      ? createAdminSupabaseClient()
      : await createServerSupabaseClient();

    const { data, error } = await client
      .from("Category")
      .insert({
        id: `cat-${slug}-${Date.now().toString(36)}`,
        slug,
        name: parsed.data.name.trim(),
        description: parsed.data.shortDesc.trim(),
        imageUrl: parsed.data.image,
      })
      .select("id, slug, name, description, imageUrl")
      .single();

    if (error) {
      return NextResponse.json(
        { error: error.message || "Failed to add category." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        category: {
          id: data.id,
          slug: data.slug,
          name: data.name,
          shortDesc: data.description,
          image: data.imageUrl,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/admin/categories error:", err);
    return NextResponse.json({ error: "Failed to add category." }, { status: 500 });
  }
}
