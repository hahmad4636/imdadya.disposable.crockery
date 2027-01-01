import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  createAdminSupabaseClient,
  isServiceRoleConfigured,
} from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/db-status";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(req: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase Auth is not configured in environment variables." },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid email and password." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const supabase = await createServerSupabaseClient();

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: parsed.data.password,
    });

    if (error || !data.user) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    // Strict server-side owner verification (app_metadata ONLY, never user_metadata)
    if (data.user.app_metadata?.role !== "owner") {
      await supabase.auth.signOut();
      return NextResponse.json(
        { error: "Access denied. This account is not an authorized shop owner." },
        { status: 403 }
      );
    }

    // Cross-check public.owners allowlist table
    const lookupClient = isServiceRoleConfigured()
      ? createAdminSupabaseClient()
      : supabase;

    const { data: ownerRow } = await lookupClient
      .from("owners")
      .select("id, email, name")
      .or(`supabase_user_id.eq.${data.user.id},email.ilike.${email}`)
      .maybeSingle();

    if (!ownerRow) {
      await supabase.auth.signOut();
      return NextResponse.json(
        { error: "Access denied. Your email is not in the authorized owners list." },
        { status: 403 }
      );
    }

    return NextResponse.json({
      ok: true,
      owner: {
        id: ownerRow.id,
        email: ownerRow.email,
        name: ownerRow.name,
      },
    });
  } catch (err) {
    console.error("POST /api/auth/login error:", err);
    return NextResponse.json(
      { error: "Unable to sign in right now. Please try again." },
      { status: 500 }
    );
  }
}
