import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  generateInviteToken,
  MAX_OWNERS,
  requireAuthorizedOwner,
} from "@/lib/auth/owner";
import {
  createAdminSupabaseClient,
  isServiceRoleConfigured,
} from "@/lib/supabase/admin";

const inviteSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  name: z.string().min(2, "Please enter the owner's name.").max(100),
});

export async function POST(req: NextRequest) {
  const { owner, errorResponse } = await requireAuthorizedOwner();
  if (errorResponse) return errorResponse;

  if (!isServiceRoleConfigured()) {
    return NextResponse.json(
      {
        error:
          "Inviting new owners requires SUPABASE_SERVICE_ROLE_KEY in your server environment variables.",
      },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const parsed = inviteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid invitation data." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const name = parsed.data.name.trim();
    const admin = createAdminSupabaseClient();

    // Check existing owner & pending invite counts (enforce max 5 total owners)
    const [{ data: existingOwners }, { data: pendingInvites }] =
      await Promise.all([
        admin.from("owners").select("id, email"),
        admin
          .from("owner_invitations")
          .select("id, email")
          .eq("status", "pending")
          .gt("expires_at", new Date().toISOString()),
      ]);

    if ((existingOwners ?? []).some((o) => o.email.toLowerCase() === email)) {
      return NextResponse.json(
        { error: "This email is already an authorized shop owner." },
        { status: 409 }
      );
    }

    const activePending = (pendingInvites ?? []).filter(
      (i) => i.email.toLowerCase() !== email
    );
    const totalReserved = (existingOwners?.length ?? 0) + activePending.length;

    if (totalReserved >= MAX_OWNERS) {
      return NextResponse.json(
        {
          error: `Maximum of ${MAX_OWNERS} owners reached (including pending invitations). Revoke a pending invite first if needed.`,
        },
        { status: 409 }
      );
    }

    // Revoke any previous pending invite for this same email
    await admin
      .from("owner_invitations")
      .update({ status: "revoked" })
      .ilike("email", email)
      .eq("status", "pending");

    const { raw, hash } = generateInviteToken();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

    const { data: savedInvite, error: insertErr } = await admin
      .from("owner_invitations")
      .insert({
        email,
        name,
        token_hash: hash,
        invited_by: owner.email,
        status: "pending",
        expires_at: expiresAt,
      })
      .select("id, email, name, invited_by, status, expires_at, created_at")
      .single();

    if (insertErr) {
      return NextResponse.json(
        { error: "Failed to save owner invitation." },
        { status: 500 }
      );
    }

    const origin = req.nextUrl.origin;
    const inviteUrl = `${origin}/admin/accept-invite?token=${raw}`;

    // Also attempt sending an email via Supabase Auth invite (graceful fallback if SMTP not configured)
    let emailSent = false;
    try {
      const { error: mailErr } = await admin.auth.admin.inviteUserByEmail(email, {
        redirectTo: inviteUrl,
      });
      if (!mailErr) emailSent = true;
    } catch {
      emailSent = false;
    }

    return NextResponse.json(
      {
        ok: true,
        invitation: savedInvite,
        inviteUrl,
        emailSent,
        message: emailSent
          ? `Invitation email sent to ${email}. You can also copy the secure invite link below.`
          : `Secure invitation created for ${email}. Share the one-time invite link below so they can set their password.`,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/admin/owners/invite error:", err);
    return NextResponse.json(
      { error: "Failed to create invitation." },
      { status: 500 }
    );
  }
}
