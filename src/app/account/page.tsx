"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { formatINR } from "@/lib/format";

interface OrderSummary {
  id: string;
  order_number: string;
  status: string;
  total_paise: number;
  created_at: string;
}

export default function AccountPage() {
  const supabase = createClient();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setUserEmail(data.user.email ?? null);
        supabase
          .from("orders")
          .select("id, order_number, status, total_paise, created_at")
          .eq("user_id", data.user.id)
          .order("created_at", { ascending: false })
          .then(({ data: ord }) => {
            if (ord) setOrders(ord);
          });
      }
    });
  }, [supabase]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setMessage("Supabase is not configured yet.");
      return;
    }
    setMessage("");
    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) setMessage(error.message);
      else window.location.reload();
    } else {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) setMessage(error.message);
      else setMessage("Check your email to confirm your account.");
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    window.location.reload();
  };

  if (userEmail) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-heading text-3xl font-semibold text-ink">
              My Account
            </h1>
            <p className="text-sm text-ink/75">{userEmail}</p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="rounded-full border border-sky/40 px-5 py-2 font-heading text-sm text-ink hover:bg-sunshine/40"
          >
            Sign out
          </button>
        </div>

        <h2 className="mt-10 font-heading text-xl font-semibold text-ink">
          Order History
        </h2>
        {orders.length === 0 ? (
          <div className="mt-4 rounded-3xl border border-sky/30 bg-sunshine/20 p-6 text-sm text-ink/80">
            You haven&apos;t placed any orders yet.{" "}
            <Link href="/shop" className="font-semibold text-roo-orange">
              Start shopping
            </Link>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {orders.map((o) => (
              <div
                key={o.id}
                className="flex items-center justify-between rounded-2xl border border-sky/30 bg-white p-4"
              >
                <div>
                  <p className="font-heading font-semibold text-ink">
                    {o.order_number}
                  </p>
                  <p className="text-xs text-ink/70">
                    {new Date(o.created_at).toLocaleDateString("en-IN")}
                  </p>
                </div>
                <div className="text-right">
                  <span className="rounded-full bg-sky/25 px-3 py-1 font-heading text-xs uppercase text-ink">
                    {o.status}
                  </span>
                  <p className="mt-1 font-heading text-sm font-semibold text-roo-orange">
                    {formatINR(o.total_paise)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <h1 className="font-heading text-3xl font-semibold text-ink">
        {mode === "login" ? "Welcome back" : "Create account"}
      </h1>
      <p className="mt-1 text-sm text-ink/75">
        Sign in to view your orders and saved wishlist.
      </p>

      <form
        onSubmit={handleAuth}
        className="mt-6 space-y-4 rounded-3xl border border-sky/30 bg-white p-6"
      >
        <div>
          <label className="block font-heading text-sm font-medium text-ink">
            Email
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-2xl border border-sky/40 px-4 py-2.5 text-sm outline-none focus:border-idea-blue"
          />
        </div>
        <div>
          <label className="block font-heading text-sm font-medium text-ink">
            Password
          </label>
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-2xl border border-sky/40 px-4 py-2.5 text-sm outline-none focus:border-idea-blue"
          />
        </div>
        <button
          type="submit"
          className="w-full rounded-full bg-roo-orange px-6 py-3 font-heading text-base font-medium text-white hover:opacity-95"
        >
          {mode === "login" ? "Sign in" : "Create account"}
        </button>
      </form>

      {message && (
        <p className="mt-4 rounded-2xl bg-sunshine/40 p-3 text-sm text-ink">
          {message}
        </p>
      )}

      <p className="mt-4 text-center text-sm text-ink/75">
        {mode === "login" ? "New to Thinkaroo? " : "Already have an account? "}
        <button
          type="button"
          onClick={() => setMode(mode === "login" ? "signup" : "login")}
          className="font-semibold text-idea-blue hover:underline"
        >
          {mode === "login" ? "Create an account" : "Sign in"}
        </button>
      </p>
    </div>
  );
}
