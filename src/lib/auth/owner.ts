import { createHash, randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  createAdminSupabaseClient,
  isServiceRoleConfigured,
} from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/db-status";

export const MAX_OWNERS = 5;

export interface AuthorizedOwner {
  id: string;
  supabaseUserId: string;
  email: string;
  name: string;
  invitedBy: string | null;
  createdAt: string;
}

export function hashInviteToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function generateInviteToken(): { raw: string; hash: string } {
  const raw = randomBytes(32).toString("hex");
  return { raw, hash: hashInviteToken(raw) };
}

/**
 * Verifies the currently logged-in Supabase user is an authorized shop owner.
 * Security rules:
 * 1. Calls supabase.auth.getUser() (server-verified JWT, NOT getSession()).
 * 2. Requires app_metadata.role === 'owner' (NEVER trusts user_metadata).
 * 3. When service role is configured, cross-checks the public.owners allowlist table.
 */
export async function getAuthorizedOwner(): Promise<AuthorizedOwner | null> {
  if (!isSupabaseConfigured()) return null;

  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user || !user.email) return null;

    const appRole = user.app_metadata?.role;
    if (appRole !== "owner") return null;

    const normalizedEmail = user.email.toLowerCase();

    if (isServiceRoleConfigured()) {
      const admin = createAdminSupabaseClient();
      const { data: ownerRow } = await admin
        .from("owners")
        .select("id, supabase_user_id, email, name, invited_by, created_at")
        .or(`supabase_user_id.eq.${user.id},email.ilike.${normalizedEmail}`)
        .maybeSingle();

      if (!ownerRow) return null;

      return {
        id: ownerRow.id,
        supabaseUserId: ownerRow.supabase_user_id ?? user.id,
        email: ownerRow.email,
        name: ownerRow.name,
        invitedBy: ownerRow.invited_by ?? null,
        createdAt: ownerRow.created_at,
      };
    }

    // Fallback when service role key is absent: check via user-scoped RLS query
    const { data: ownerRow } = await supabase
      .from("owners")
      .select("id, supabase_user_id, email, name, invited_by, created_at")
      .or(`supabase_user_id.eq.${user.id},email.ilike.${normalizedEmail}`)
      .maybeSingle();

    if (!ownerRow) return null;

    return {
      id: ownerRow.id,
      supabaseUserId: ownerRow.supabase_user_id ?? user.id,
      email: ownerRow.email,
      name: ownerRow.name,
      invitedBy: ownerRow.invited_by ?? null,
      createdAt: ownerRow.created_at,
    };
  } catch {
    return null;
  }
}

export async function requireAuthorizedOwner(): Promise<
  | { owner: AuthorizedOwner; errorResponse: null }
  | { owner: null; errorResponse: NextResponse }
> {
  if (!isSupabaseConfigured()) {
    return {
      owner: null,
      errorResponse: NextResponse.json(
        { error: "Supabase authentication is not configured." },
        { status: 503 }
      ),
    };
  }

  const owner = await getAuthorizedOwner();
  if (!owner) {
    return {
      owner: null,
      errorResponse: NextResponse.json(
        { error: "Unauthorized. Only authorized shop owners can perform this action." },
        { status: 403 }
      ),
    };
  }

  return { owner, errorResponse: null };
}
