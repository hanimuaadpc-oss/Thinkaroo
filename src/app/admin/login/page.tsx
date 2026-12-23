"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [factorId, setFactorId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setError(
        "Supabase is not configured yet. Use the local Admin Demo below to preview and test."
      );
      return;
    }
    setLoading(true);
    setError("");

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      setError(signInError.message);
      setLoading(false);
      return;
    }

    const { data: factors } = await supabase.auth.mfa.listFactors();
    const totp = factors?.totp?.[0];
    if (totp) {
      setFactorId(totp.id);
      setLoading(false);
      return;
    }

    router.push("/admin");
  };

  const handleVerify2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !factorId) return;
    setLoading(true);
    setError("");

    const { data: challenge, error: chErr } =
      await supabase.auth.mfa.challenge({ factorId });
    if (chErr) {
      setError(chErr.message);
      setLoading(false);
      return;
    }

    const { error: verErr } = await supabase.auth.mfa.verify({
      factorId,
      challengeId: challenge.id,
      code: totpCode,
    });

    if (verErr) {
      setError(verErr.message);
      setLoading(false);
      return;
    }

    router.push("/admin");
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <h1 className="font-serif text-4xl font-light italic text-ink">
        Admin Sign In
      </h1>
      <p className="mt-1 text-sm text-ink/75">
        Invite-only access for Thinkaroo owners and staff.
      </p>

      {!factorId ? (
        <form
          onSubmit={handleLogin}
          className="mt-6 space-y-4 border border-ink/10 bg-cream p-6"
        >
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-ink/75">
              Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full border border-ink/20 bg-white px-4 py-2.5 text-sm outline-none focus:border-ink"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-ink/75">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full border border-ink/20 bg-white px-4 py-2.5 text-sm outline-none focus:border-ink"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-ink px-6 py-3 text-sm font-medium tracking-wide text-white hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Continue"}
          </button>
        </form>
      ) : (
        <form
          onSubmit={handleVerify2FA}
          className="mt-6 space-y-4 border border-ink/10 bg-cream p-6"
        >
          <p className="text-sm text-ink">
            Enter the 6-digit code from your authenticator app.
          </p>
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]{6}"
            required
            placeholder="123456"
            value={totpCode}
            onChange={(e) => setTotpCode(e.target.value)}
            className="w-full border border-ink/20 bg-white px-4 py-2.5 text-center font-serif text-2xl tracking-widest outline-none focus:border-ink"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-roo-orange px-6 py-3 text-sm font-medium text-white"
          >
            {loading ? "Verifying..." : "Verify 2FA"}
          </button>
        </form>
      )}

      {error && (
        <p className="mt-4 bg-red-50 p-3 text-sm text-red-700">{error}</p>
      )}

      <div className="mt-6 border border-ink/10 bg-sunshine/35 p-4 text-center">
        <p className="text-xs text-ink/80">
          Just exploring or configuring before connecting Supabase?
        </p>
        <Link
          href="/admin/demo"
          className="mt-2.5 inline-block bg-white px-5 py-2 text-xs font-semibold uppercase tracking-wider text-ink border border-ink/15 hover:bg-ink hover:text-white transition-colors"
        >
          Open Admin Demo (Local Preview)
        </Link>
      </div>
    </div>
  );
}
