import { NextRequest, NextResponse } from "next/server";
import { requireAuthorizedOwner } from "@/lib/auth/owner";
import {
  createAdminSupabaseClient,
  isServiceRoleConfigured,
} from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAuthorizedOwner();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const client = isServiceRoleConfigured()
      ? createAdminSupabaseClient()
      : await createServerSupabaseClient();

    const { error } = await client
      .from("owner_invitations")
      .update({ status: "revoked" })
      .eq("id", id);

    if (error) {
      return NextResponse.json(
        { error: "Failed to revoke invitation." },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/admin/owners/invite/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to revoke invitation." },
      { status: 500 }
    );
  }
}
