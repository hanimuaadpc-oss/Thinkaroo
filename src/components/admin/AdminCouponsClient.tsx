"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function AdminCouponsClient() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"percent" | "fixed_paise">(
    "percent"
  );
  const [value, setValue] = useState("");
  const [minOrderRupees, setMinOrderRupees] = useState("0");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    const numVal = Number(value);
    const discountValue =
      discountType === "percent" ? Math.round(numVal) : Math.round(numVal * 100);
    const minOrderPaise = Math.round(Number(minOrderRupees || 0) * 100);

    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: code.toUpperCase(),
          discountType,
          discountValue,
          minOrderPaise,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error ?? "Failed to create coupon.");
      } else {
        setMessage(`Created coupon ${data.coupon.code}.`);
        setCode("");
        setValue("");
        router.refresh();
      }
    } catch {
      setMessage("Network error.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-6 grid gap-4 rounded-3xl border border-sky/30 bg-sunshine/20 p-6 sm:grid-cols-4"
    >
      <input
        type="text"
        required
        placeholder="CODE (e.g. ROO10)"
        value={code}
        onChange={(e) => setCode(e.target.value.toUpperCase())}
        className="rounded-2xl border border-sky/40 bg-white px-4 py-2.5 text-sm outline-none focus:border-idea-blue"
      />
      <select
        value={discountType}
        onChange={(e) =>
          setDiscountType(e.target.value as "percent" | "fixed_paise")
        }
        className="rounded-2xl border border-sky/40 bg-white px-4 py-2.5 text-sm outline-none focus:border-idea-blue"
      >
        <option value="percent">Percentage (%)</option>
        <option value="fixed_paise">Fixed (INR)</option>
      </select>
      <input
        type="number"
        required
        min={1}
        placeholder={discountType === "percent" ? "Percent (e.g. 10)" : "Amount (₹)"}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="rounded-2xl border border-sky/40 bg-white px-4 py-2.5 text-sm outline-none focus:border-idea-blue"
      />
      <input
        type="number"
        min={0}
        placeholder="Min order (₹)"
        value={minOrderRupees}
        onChange={(e) => setMinOrderRupees(e.target.value)}
        className="rounded-2xl border border-sky/40 bg-white px-4 py-2.5 text-sm outline-none focus:border-idea-blue"
      />
      <div className="flex items-center justify-between sm:col-span-4">
        <span className="text-xs font-semibold text-ink">{message}</span>
        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-roo-orange px-6 py-2 font-heading text-sm font-medium text-white hover:opacity-95 disabled:opacity-50"
        >
          {saving ? "Creating..." : "Create Coupon"}
        </button>
      </div>
    </form>
  );
}
