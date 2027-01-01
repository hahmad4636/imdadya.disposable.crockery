"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { CheckCircle2, KeyRound, Loader2, ArrowLeft } from "lucide-react";

function AcceptInviteForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token") ?? "";

  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!token) {
      setError("Invitation token is missing from this link.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/accept-invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          password,
          name: name.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Could not accept invitation.");
        setLoading(false);
        return;
      }
      setSuccess(true);
      window.setTimeout(() => router.push("/admin/login"), 2000);
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="rounded-2xl border border-primary/30 bg-surface p-8 text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-full bg-primary-container flex items-center justify-center">
          <CheckCircle2 className="w-8 h-8 text-primary" />
        </div>
        <h1 className="font-display font-bold text-2xl text-on-background">
          Owner Account Activated!
        </h1>
        <p className="text-sm text-on-surface-variant">
          Your password has been set securely. Redirecting you to Owner Login...
        </p>
        <Link
          href="/admin/login"
          className="inline-flex items-center justify-center h-10 px-5 rounded-lg bg-primary text-on-primary text-sm font-semibold"
        >
          Go to Owner Login
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-outline-variant bg-surface p-7 sm:p-8 shadow-sm">
      <div className="text-center mb-6">
        <div className="w-12 h-12 mx-auto rounded-xl bg-secondary text-on-secondary flex items-center justify-center mb-3">
          <KeyRound className="w-6 h-6" />
        </div>
        <h1 className="font-display font-bold text-3xl text-on-background">
          Set Owner Password
        </h1>
        <p className="text-sm text-on-surface-variant mt-1">
          Accept your secure invitation to manage Imdadiya Center Disposable Crockery.
        </p>
      </div>

      {!token && (
        <div className="mb-4 p-3 rounded-lg bg-secondary-container text-on-secondary-container text-xs font-medium">
          Missing invitation token. Please open the exact invitation link shared by an existing shop owner.
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-4 p-3 rounded-lg bg-secondary-container text-on-secondary-container text-xs font-medium"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
            Your Name (Optional)
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name"
            className="w-full h-11 px-3.5 rounded-lg bg-surface-low border border-outline-variant text-sm focus:outline-none focus:border-primary"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
            Create Password (min 8 characters) *
          </label>
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full h-11 px-3.5 rounded-lg bg-surface-low border border-outline-variant text-sm focus:outline-none focus:border-primary"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
            Confirm Password *
          </label>
          <input
            type="password"
            required
            minLength={8}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full h-11 px-3.5 rounded-lg bg-surface-low border border-outline-variant text-sm focus:outline-none focus:border-primary"
          />
        </div>
        <button
          type="submit"
          disabled={loading || !token}
          className="w-full h-11 rounded-lg bg-primary text-on-primary text-sm font-semibold hover:bg-[#0f3f22] disabled:opacity-60 inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          <span>{loading ? "Activating..." : "Activate Owner Account"}</span>
        </button>
      </form>
    </div>
  );
}

export default function AcceptInvitePage() {
  return (
    <div className="min-h-screen bg-surface-low flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-on-surface-variant hover:text-primary"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Storefront
        </Link>
        <Suspense fallback={<div className="h-72 rounded-2xl bg-surface border border-outline-variant" />}>
          <AcceptInviteForm />
        </Suspense>
      </div>
    </div>
  );
}
