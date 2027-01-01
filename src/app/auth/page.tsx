import { redirect } from "next/navigation";

/**
 * Public signup is disabled for security.
 * Customers browse and place orders without needing an account.
 * Redirects to the dedicated Owner Admin Login page.
 */
export default function AuthRedirectPage() {
  redirect("/admin/login");
}
