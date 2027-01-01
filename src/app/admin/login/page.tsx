"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, ArrowLeft, ShieldCheck, Loader2 } from "lucide-react";

export default function OwnerLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Login failed. Please check your credentials.");
        setLoading(false);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-low flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-on-surface-variant hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Storefront
        </Link>

        <div className="rounded-2xl border border-outline-variant bg-surface p-7 sm:p-8 shadow-sm">
          <div className="text-center mb-6">
            <div className="w-12 h-12 mx-auto rounded-xl bg-primary text-on-primary flex items-center justify-center mb-3">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h1 className="font-display font-bold text-3xl text-on-background">
              Owner Admin Login
            </h1>
            <p className="text-sm text-on-surface-variant mt-1">
              Imdadiya Center Disposable Crockery
            </p>
            <p className="text-xs text-outline mt-2 inline-flex items-center gap-1">
              <Lock className="w-3 h-3" />
              Restricted to authorized shop owners only
            </p>
          </div>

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
              <label
                htmlFor="owner-email"
                className="block text-xs font-semibold text-on-surface-variant mb-1.5"
              >
                Owner Email Address
              </label>
              <input
                id="owner-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="owner@imdadiyacenter.pk"
                className="w-full h-11 px-3.5 rounded-lg bg-surface-low border border-outline-variant text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
              />
            </div>

            <div>
              <label
                htmlFor="owner-password"
                className="block text-xs font-semibold text-on-surface-variant mb-1.5"
              >
                Password
              </label>
              <input
                id="owner-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full h-11 px-3.5 rounded-lg bg-surface-low border border-outline-variant text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-lg bg-primary text-on-primary text-sm font-semibold hover:bg-[#0f3f22] disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{loading ? "Verifying..." : "Sign In as Owner"}</span>
            </button>
          </form>

          <p className="mt-6 pt-5 border-t border-outline-variant text-center text-xs text-on-surface-variant leading-relaxed">
            Public registration is disabled. Additional shop owners can only join
            through a secure invitation sent by an existing owner.
          </p>
        </div>
      </div>
    </div>
  );
}
