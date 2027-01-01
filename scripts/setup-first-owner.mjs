/**
 * Secure one-time server-side script to create the FIRST authorized shop owner.
 *
 * Usage (Windows PowerShell):
 *   $env:FIRST_OWNER_EMAIL="owner@yourdomain.com"
 *   $env:FIRST_OWNER_NAME="Main Owner"
 *   $env:FIRST_OWNER_PASSWORD="YourStrongPassword123!"
 *   node scripts/setup-first-owner.mjs
 *
 * Requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env
 * (NEVER hardcode passwords or commit .env to GitHub!)
 */

import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

function loadEnvFile() {
  const envPath = path.join(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let value = trimmed.slice(eqIdx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

async function main() {
  loadEnvFile();

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const email = process.env.FIRST_OWNER_EMAIL?.trim().toLowerCase();
  const name = process.env.FIRST_OWNER_NAME?.trim() || "Shop Owner";
  const password = process.env.FIRST_OWNER_PASSWORD;

  if (!supabaseUrl || !serviceRoleKey || serviceRoleKey.includes("YOUR_")) {
    console.error("ERROR: Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.");
    process.exit(1);
  }

  if (!email || !password || password.length < 8) {
    console.error(
      "ERROR: Set FIRST_OWNER_EMAIL and FIRST_OWNER_PASSWORD (min 8 chars) environment variables before running this script."
    );
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // Check existing owners count
  const { count, error: countErr } = await supabase
    .from("owners")
    .select("*", { count: "exact", head: true });

  if (countErr) {
    console.error(
      "ERROR: Could not query public.owners table. Run supabase/migrations/20261230_owner_system_rls.sql first.",
      countErr.message
    );
    process.exit(1);
  }

  if ((count ?? 0) >= 5) {
    console.error("ERROR: Maximum limit of 5 authorized owners already reached.");
    process.exit(1);
  }

  // Create or update Supabase Auth user with app_metadata.role = 'owner'
  const { data: listData, error: listErr } = await supabase.auth.admin.listUsers();
  if (listErr) {
    console.error("ERROR: Failed to check existing auth users:", listErr.message);
    process.exit(1);
  }

  let authUser = listData.users.find((u) => u.email?.toLowerCase() === email);

  if (authUser) {
    const { data: updated, error: updateErr } = await supabase.auth.admin.updateUserById(
      authUser.id,
      {
        password,
        email_confirm: true,
        app_metadata: { ...(authUser.app_metadata ?? {}), role: "owner" },
      }
    );
    if (updateErr) {
      console.error("ERROR: Failed to update existing user:", updateErr.message);
      process.exit(1);
    }
    authUser = updated.user;
    console.log("Updated existing Supabase Auth user with owner role.");
  } else {
    const { data: created, error: createErr } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      app_metadata: { role: "owner" },
    });
    if (createErr) {
      console.error("ERROR: Failed to create auth user:", createErr.message);
      process.exit(1);
    }
    authUser = created.user;
    console.log("Created new Supabase Auth user with owner role.");
  }

  // Upsert into public.owners allowlist table
  const { error: upsertErr } = await supabase.from("owners").upsert(
    {
      supabase_user_id: authUser.id,
      email,
      name,
      invited_by: "initial-setup",
    },
    { onConflict: "email" }
  );

  if (upsertErr) {
    console.error("ERROR: Failed to insert owner record:", upsertErr.message);
    process.exit(1);
  }

  console.log(`\nSUCCESS! First authorized owner ready:\n  Email: ${email}\n  Name:  ${name}\n  Login: /admin/login`);
}

main();
