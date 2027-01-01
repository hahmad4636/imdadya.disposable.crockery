-- Imdadiya Center Disposable Crockery
-- Owner Management System, Storage Bucket & Strict Row Level Security (RLS)
-- Note: Uses app_metadata.role = 'owner' (NEVER user_metadata!) + public.owners allowlist table.

-- 1. Authorized Owners Table (Max 5 owners)
CREATE TABLE IF NOT EXISTS "public"."owners" (
  "id" TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "supabase_user_id" UUID UNIQUE,
  "email" TEXT NOT NULL UNIQUE,
  "name" TEXT NOT NULL,
  "invited_by" TEXT,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Owner Invitations Table (One-time hashed token)
CREATE TABLE IF NOT EXISTS "public"."owner_invitations" (
  "id" TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "email" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "token_hash" TEXT NOT NULL UNIQUE,
  "invited_by" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'pending' CHECK ("status" IN ('pending', 'accepted', 'revoked')),
  "expires_at" TIMESTAMPTZ NOT NULL,
  "accepted_at" TIMESTAMPTZ,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS "idx_owner_invitations_email" ON "public"."owner_invitations" (lower("email"));
CREATE INDEX IF NOT EXISTS "idx_owner_invitations_status" ON "public"."owner_invitations" ("status");

-- 3. Enforce maximum 5 authorized owners at the database level
CREATE OR REPLACE FUNCTION "public"."check_max_owners"()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
DECLARE
  owner_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO owner_count FROM "public"."owners";
  IF owner_count >= 5 THEN
    RAISE EXCEPTION 'Maximum of 5 authorized shop owners allowed.';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS "trg_check_max_owners" ON "public"."owners";
CREATE TRIGGER "trg_check_max_owners"
  BEFORE INSERT ON "public"."owners"
  FOR EACH ROW
  EXECUTE FUNCTION "public"."check_max_owners"();

-- 4. Helper predicate: true only if authenticated user has app_metadata.role = 'owner'
--    AND exists in public.owners allowlist table
CREATE OR REPLACE FUNCTION "public"."is_authorized_owner"()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY INVOKER
AS $$
  SELECT (
    COALESCE((auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'owner'
    AND EXISTS (
      SELECT 1
      FROM "public"."owners" o
      WHERE o."supabase_user_id" = (SELECT auth.uid())
         OR lower(o."email") = lower(COALESCE((auth.jwt() ->> 'email'), ''))
    )
  );
$$;

-- 5. Enable Row Level Security on ALL public tables
ALTER TABLE "public"."owners" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."owner_invitations" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."Category" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."Product" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."Order" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."OrderItem" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."Invoice" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."User" ENABLE ROW LEVEL SECURITY;

-- 6. Policies: public.owners (owners only; no public access)
DROP POLICY IF EXISTS "Owners read owners" ON "public"."owners";
CREATE POLICY "Owners read owners" ON "public"."owners"
  FOR SELECT TO authenticated
  USING ("public"."is_authorized_owner"());

DROP POLICY IF EXISTS "Owners manage owners" ON "public"."owners";
CREATE POLICY "Owners manage owners" ON "public"."owners"
  FOR ALL TO authenticated
  USING ("public"."is_authorized_owner"())
  WITH CHECK ("public"."is_authorized_owner"());

-- 7. Policies: public.owner_invitations (owners only)
DROP POLICY IF EXISTS "Owners manage invitations" ON "public"."owner_invitations";
CREATE POLICY "Owners manage invitations" ON "public"."owner_invitations"
  FOR ALL TO authenticated
  USING ("public"."is_authorized_owner"())
  WITH CHECK ("public"."is_authorized_owner"());

-- 8. Policies: public.Category (public read, owner write)
DROP POLICY IF EXISTS "Public read categories" ON "public"."Category";
CREATE POLICY "Public read categories" ON "public"."Category"
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Owners insert categories" ON "public"."Category";
CREATE POLICY "Owners insert categories" ON "public"."Category"
  FOR INSERT TO authenticated
  WITH CHECK ("public"."is_authorized_owner"());

DROP POLICY IF EXISTS "Owners update categories" ON "public"."Category";
CREATE POLICY "Owners update categories" ON "public"."Category"
  FOR UPDATE TO authenticated
  USING ("public"."is_authorized_owner"())
  WITH CHECK ("public"."is_authorized_owner"());

DROP POLICY IF EXISTS "Owners delete categories" ON "public"."Category";
CREATE POLICY "Owners delete categories" ON "public"."Category"
  FOR DELETE TO authenticated
  USING ("public"."is_authorized_owner"());

-- 9. Policies: public.Product (public read active, owner full access)
DROP POLICY IF EXISTS "Public read active products" ON "public"."Product";
CREATE POLICY "Public read active products" ON "public"."Product"
  FOR SELECT TO anon, authenticated
  USING ("isActive" = true OR "public"."is_authorized_owner"());

DROP POLICY IF EXISTS "Owners insert products" ON "public"."Product";
CREATE POLICY "Owners insert products" ON "public"."Product"
  FOR INSERT TO authenticated
  WITH CHECK ("public"."is_authorized_owner"());

DROP POLICY IF EXISTS "Owners update products" ON "public"."Product";
CREATE POLICY "Owners update products" ON "public"."Product"
  FOR UPDATE TO authenticated
  USING ("public"."is_authorized_owner"())
  WITH CHECK ("public"."is_authorized_owner"());

DROP POLICY IF EXISTS "Owners delete products" ON "public"."Product";
CREATE POLICY "Owners delete products" ON "public"."Product"
  FOR DELETE TO authenticated
  USING ("public"."is_authorized_owner"());

-- 10. Policies: Orders, OrderItems, Invoices, Users (owner read/manage; public orders placed via server API)
DROP POLICY IF EXISTS "Owners manage orders" ON "public"."Order";
CREATE POLICY "Owners manage orders" ON "public"."Order"
  FOR ALL TO authenticated
  USING ("public"."is_authorized_owner"())
  WITH CHECK ("public"."is_authorized_owner"());

DROP POLICY IF EXISTS "Owners manage order items" ON "public"."OrderItem";
CREATE POLICY "Owners manage order items" ON "public"."OrderItem"
  FOR ALL TO authenticated
  USING ("public"."is_authorized_owner"())
  WITH CHECK ("public"."is_authorized_owner"());

DROP POLICY IF EXISTS "Owners manage invoices" ON "public"."Invoice";
CREATE POLICY "Owners manage invoices" ON "public"."Invoice"
  FOR ALL TO authenticated
  USING ("public"."is_authorized_owner"())
  WITH CHECK ("public"."is_authorized_owner"());

DROP POLICY IF EXISTS "Owners read users" ON "public"."User";
CREATE POLICY "Owners read users" ON "public"."User"
  FOR SELECT TO authenticated
  USING ("public"."is_authorized_owner"());

-- 11. Supabase Storage Bucket for Product & Category Images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'product-images',
  'product-images',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read product images" ON storage.objects;
CREATE POLICY "Public read product images" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'product-images');

DROP POLICY IF EXISTS "Owners upload product images" ON storage.objects;
CREATE POLICY "Owners upload product images" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'product-images' AND "public"."is_authorized_owner"());

DROP POLICY IF EXISTS "Owners update product images" ON storage.objects;
CREATE POLICY "Owners update product images" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'product-images' AND "public"."is_authorized_owner"())
  WITH CHECK (bucket_id = 'product-images' AND "public"."is_authorized_owner"());

DROP POLICY IF EXISTS "Owners delete product images" ON storage.objects;
CREATE POLICY "Owners delete product images" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'product-images' AND "public"."is_authorized_owner"());
