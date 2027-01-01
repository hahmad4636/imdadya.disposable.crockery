import { NextResponse } from "next/server";
import { MAX_OWNERS, requireAuthorizedOwner } from "@/lib/auth/owner";
import {
  createAdminSupabaseClient,
  isServiceRoleConfigured,
} from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET() {
  const { owner, errorResponse } = await requireAuthorizedOwner();
  if (errorResponse) return errorResponse;

  try {
    const client = isServiceRoleConfigured()
      ? createAdminSupabaseClient()
      : await createServerSupabaseClient();

    const [{ data: owners }, { data: invitations }] = await Promise.all([
      client
        .from("owners")
        .select("id, email, name, invited_by, created_at")
        .order("created_at", { ascending: true }),
      client
        .from("owner_invitations")
        .select("id, email, name, invited_by, status, expires_at, created_at")
        .eq("status", "pending")
        .order("created_at", { ascending: false }),
    ]);

    return NextResponse.json({
      currentOwnerEmail: owner.email,
      maxOwners: MAX_OWNERS,
      owners: owners ?? [],
      invitations: invitations ?? [],
    });
  } catch (err) {
    console.error("GET /api/admin/owners error:", err);
    return NextResponse.json(
      { error: "Failed to load owners." },
      { status: 500 }
    );
  }
}
