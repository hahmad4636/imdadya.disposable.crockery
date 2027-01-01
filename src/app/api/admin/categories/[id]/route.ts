import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAuthorizedOwner } from "@/lib/auth/owner";
import {
  createAdminSupabaseClient,
  isServiceRoleConfigured,
} from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const updateCategorySchema = z.object({
  name: z.string().min(2).max(100).optional(),
  shortDesc: z.string().min(2).max(200).optional(),
  image: z.string().min(1).optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAuthorizedOwner();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateCategorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid category update." },
        { status: 400 }
      );
    }

    const client = isServiceRoleConfigured()
      ? createAdminSupabaseClient()
      : await createServerSupabaseClient();

    const { data, error } = await client
      .from("Category")
      .update({
        ...(parsed.data.name ? { name: parsed.data.name.trim() } : {}),
        ...(parsed.data.shortDesc
          ? { description: parsed.data.shortDesc.trim() }
          : {}),
        ...(parsed.data.image ? { imageUrl: parsed.data.image } : {}),
        updatedAt: new Date().toISOString(),
      })
      .or(`id.eq.${id},slug.eq.${id}`)
      .select("id, slug, name, description, imageUrl")
      .single();

    if (error) {
      return NextResponse.json(
        { error: "Failed to update category." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      category: {
        id: data.id,
        slug: data.slug,
        name: data.name,
        shortDesc: data.description,
        image: data.imageUrl,
      },
    });
  } catch (err) {
    console.error("PATCH /api/admin/categories/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to update category." },
      { status: 500 }
    );
  }
}
