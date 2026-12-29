"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, UserCheck, ArrowRight } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import Footer from "@/components/Footer";
import { useStore } from "@/components/StoreProvider";
import { PAKISTAN_CITIES } from "@/data/seed";

export default function AuthPage() {
  const router = useRouter();
  const { login, signup } = useStore();
  const [tab, setTab] = useState<"login" | "signup">("login");
  const [error, setError] = useState("");

  // Login state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Signup state
  const [name, setName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [city, setCity] = useState("Lahore");
  const [signupPassword, setSignupPassword] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const res = login(loginEmail);
    if (!res.ok) {
      setError(res.error || "Login failed.");
      return;
    }
    setError("");
    router.push(
      loginEmail.toLowerCase().includes("admin") ? "/admin" : "/dashboard"
    );
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    const res = signup({
      name,
      email: signupEmail,
      phone,
      city,
      businessName,
    });
    if (!res.ok) {
      setError(res.error || "Signup failed.");
      return;
    }
    setError("");
    router.push("/dashboard");
  };

  const quickLogin = (email: string) => {
    const res = login(email);
    if (res.ok) {
      router.push(email.includes("admin") ? "/admin" : "/dashboard");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface-low">
      <SiteHeader />

      <main className="flex-1 mx-auto w-full max-w-md px-4 py-12 sm:py-16">
        <div className="rounded-2xl border border-outline-variant bg-surface p-6 sm:p-8 shadow-sm">
          <div className="text-center mb-6">
            <div className="w-12 h-12 mx-auto rounded-xl bg-primary text-on-primary flex items-center justify-center font-display font-bold text-2xl mb-3">
              IC
            </div>
            <h1 className="font-display font-bold text-3xl text-on-background">
              {tab === "login" ? "Welcome Back" : "Create Account"}
            </h1>
            <p className="text-sm text-on-surface-variant mt-1">
              Manage orders, wholesale invoices, and faster checkout.
            </p>
          </div>

          <div className="grid grid-cols-2 p-1 rounded-full bg-surface-low border border-outline-variant mb-6">
            <button
              type="button"
              onClick={() => {
                setTab("login");
                setError("");
              }}
              className={`h-9 rounded-full text-sm font-semibold cursor-pointer transition-colors ${
                tab === "login"
                  ? "bg-primary text-on-primary"
                  : "text-on-surface-variant"
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("signup");
                setError("");
              }}
              className={`h-9 rounded-full text-sm font-semibold cursor-pointer transition-colors ${
                tab === "signup"
                  ? "bg-primary text-on-primary"
                  : "text-on-surface-variant"
              }`}
            >
              Sign Up
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-secondary-container text-on-secondary-container text-xs font-medium">
              {error}
            </div>
          )}

          {tab === "login" ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                  Email Address
                </label>
                <input
                  required
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="tariq@royalmehfil.pk"
                  className="w-full h-10 px-3 rounded-lg bg-surface-low border border-outline-variant text-sm focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                  Password
                </label>
                <input
                  required
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-10 px-3 rounded-lg bg-surface-low border border-outline-variant text-sm focus:outline-none focus:border-primary"
                />
              </div>
              <button
                type="submit"
                className="w-full h-11 rounded-lg bg-secondary text-on-secondary text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-accent transition-colors cursor-pointer"
              >
                <span>Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {/* Demo Switcher */}
              <div className="pt-5 mt-5 border-t border-outline-variant space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant text-center">
                  Quick Preview Accounts (Supabase Ready)
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => quickLogin("tariq@royalmehfil.pk")}
                    className="h-9 rounded-lg border border-outline-variant text-xs font-semibold text-on-surface hover:border-primary hover:text-primary inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    Customer
                  </button>
                  <button
                    type="button"
                    onClick={() => quickLogin("admin@imdadiyacenter.pk")}
                    className="h-9 rounded-lg border border-outline-variant text-xs font-semibold text-on-surface hover:border-secondary hover:text-secondary inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Admin Panel
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSignup} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                  Full Name *
                </label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg bg-surface-low border border-outline-variant text-sm focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                  Email Address *
                </label>
                <input
                  required
                  type="email"
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg bg-surface-low border border-outline-variant text-sm focus:outline-none focus:border-primary"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                    Phone *
                  </label>
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+92 300..."
                    className="w-full h-10 px-3 rounded-lg bg-surface-low border border-outline-variant text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                    City *
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg bg-surface-low border border-outline-variant text-sm focus:outline-none focus:border-primary"
                  >
                    {PAKISTAN_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                  Business Name (Optional)
                </label>
                <input
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg bg-surface-low border border-outline-variant text-sm focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                  Password *
                </label>
                <input
                  required
                  type="password"
                  minLength={6}
                  value={signupPassword}
                  onChange={(e) => setSignupPassword(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg bg-surface-low border border-outline-variant text-sm focus:outline-none focus:border-primary"
                />
              </div>
              <button
                type="submit"
                className="w-full h-11 rounded-lg bg-primary text-on-primary text-sm font-semibold hover:bg-[#0f3f22] transition-colors cursor-pointer"
              >
                Create My Account
              </button>
            </form>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
