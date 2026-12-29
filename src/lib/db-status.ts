export function isDatabaseConfigured(): boolean {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) return false;
  if (
    url.includes("YOUR_PASSWORD") ||
    url.includes("YOUR_DB_PASSWORD") ||
    url.includes("YOUR_PROJECT_REF")
  ) {
    return false;
  }
  return url.startsWith("postgres://") || url.startsWith("postgresql://");
}

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !key) return false;
  if (url.includes("YOUR_PROJECT_REF") || key.includes("YOUR_SUPABASE_ANON_KEY")) {
    return false;
  }
  return true;
}
