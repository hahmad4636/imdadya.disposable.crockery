import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAuthorizedOwner } from "@/lib/auth/owner";
import AdminDashboardClient from "@/components/admin/AdminDashboardClient";

async function ProtectedAdminGate() {
  const owner = await getAuthorizedOwner();

  if (!owner) {
    redirect("/admin/login");
  }

  return <AdminDashboardClient currentOwner={owner} />;
}

/**
 * Strictly server-protected Admin Dashboard.
 * Verifies Supabase session + app_metadata.role === 'owner' + public.owners allowlist.
 * Unauthenticated or non-owner requests are redirected immediately to /admin/login.
 */
export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-surface-low flex items-center justify-center text-sm text-on-surface-variant">
          Verifying owner access...
        </div>
      }
    >
      <ProtectedAdminGate />
    </Suspense>
  );
}
