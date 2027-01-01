import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  createAdminSupabaseClient,
  isServiceRoleConfigured,
} from "@/lib/supabase/admin";
import { hashInviteToken, MAX_OWNERS } from "@/lib/auth/owner";

const acceptSchema = z.object({
  token: z.string().min(16),
  password: z.string().min(8, "Password must be at least 8 characters."),
  name: z.string().min(2).max(100).optional(),
});

export async function POST(req: NextRequest) {
  if (!isServiceRoleConfigured()) {
    return NextResponse.json(
      { error: "Server invitation setup requires SUPABASE_SERVICE_ROLE_KEY in .env." },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const parsed = acceptSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid invitation data." },
        { status: 400 }
      );
    }

    const admin = createAdminSupabaseClient();
    const tokenHash = hashInviteToken(parsed.data.token.trim());

    const { data: invite, error: invErr } = await admin
      .from("owner_invitations")
      .select("id, email, name, invited_by, status, expires_at")
      .eq("token_hash", tokenHash)
      .maybeSingle();

    if (invErr || !invite) {
      return NextResponse.json(
        { error: "Invalid or unknown invitation link." },
        { status: 404 }
      );
    }

    if (invite.status !== "pending") {
      return NextResponse.json(
        { error: "This invitation has already been used or revoked." },
        { status: 410 }
      );
    }

    if (new Date(invite.expires_at).getTime() < Date.now()) {
      return NextResponse.json(
        { error: "This invitation link has expired. Ask an owner to send a new one." },
        { status: 410 }
      );
    }

    // Enforce max 5 authorized owners
    const { count } = await admin
      .from("owners")
      .select("*", { count: "exact", head: true });

    if ((count ?? 0) >= MAX_OWNERS) {
      return NextResponse.json(
        { error: `Maximum limit of ${MAX_OWNERS} authorized shop owners reached.` },
        { status: 409 }
      );
    }

    const email = invite.email.toLowerCase();
    const displayName = parsed.data.name?.trim() || invite.name;

    // Create or update Supabase Auth user with app_metadata.role = 'owner'
    const { data: userList } = await admin.auth.admin.listUsers();
    let authUser = userList?.users.find((u) => u.email?.toLowerCase() === email);

    if (authUser) {
      const { data: updated, error: updErr } = await admin.auth.admin.updateUserById(
        authUser.id,
        {
          password: parsed.data.password,
          email_confirm: true,
          app_metadata: { ...(authUser.app_metadata ?? {}), role: "owner" },
        }
      );
      if (updErr || !updated.user) {
        return NextResponse.json(
          { error: "Could not activate owner account." },
          { status: 500 }
        );
      }
      authUser = updated.user;
    } else {
      const { data: created, error: createErr } = await admin.auth.admin.createUser({
        email,
        password: parsed.data.password,
        email_confirm: true,
        app_metadata: { role: "owner" },
      });
      if (createErr || !created.user) {
        return NextResponse.json(
          { error: createErr?.message || "Could not create owner account." },
          { status: 500 }
        );
      }
      authUser = created.user;
    }

    // Add to public.owners table
    const { error: ownerInsertErr } = await admin.from("owners").upsert(
      {
        supabase_user_id: authUser.id,
        email,
        name: displayName,
        invited_by: invite.invited_by,
      },
      { onConflict: "email" }
    );

    if (ownerInsertErr) {
      return NextResponse.json(
        { error: "Failed to register authorized owner record." },
        { status: 500 }
      );
    }

    // Mark invitation accepted
    await admin
      .from("owner_invitations")
      .update({
        status: "accepted",
        accepted_at: new Date().toISOString(),
      })
      .eq("id", invite.id);

    return NextResponse.json({
      ok: true,
      email,
      message: "Owner account activated! You can now sign in at /admin/login.",
    });
  } catch (err) {
    console.error("POST /api/auth/accept-invite error:", err);
    return NextResponse.json(
      { error: "Failed to accept invitation." },
      { status: 500 }
    );
  }
}
