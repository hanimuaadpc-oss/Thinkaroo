"use client";

import { useState } from "react";
import { formatINR } from "@/lib/format";

interface TrackedOrder {
  order_number: string;
  status: string;
  total_paise: number;
  created_at: string;
  order_items: {
    product_name: string;
    variant_name: string;
    quantity: number;
    unit_price_paise: number;
  }[];
}

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setOrder(null);

    try {
      const res = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber, email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Order not found.");
      } else {
        setOrder(data.order);
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
      <h1 className="font-heading text-3xl font-semibold text-ink">
        Track Your Order
      </h1>
      <p className="mt-2 text-sm text-ink/75">
        Enter your Thinkaroo order number and the email used at checkout.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-4 rounded-3xl border border-sky/30 bg-white p-6"
      >
        <div>
          <label className="block font-heading text-sm font-medium text-ink">
            Order Number
          </label>
          <input
            type="text"
            required
            placeholder="e.g. THK-10024"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            className="mt-1 w-full rounded-2xl border border-sky/40 px-4 py-2.5 text-sm text-ink outline-none focus:border-idea-blue"
          />
        </div>
        <div>
          <label className="block font-heading text-sm font-medium text-ink">
            Email Address
          </label>
          <input
            type="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-2xl border border-sky/40 px-4 py-2.5 text-sm text-ink outline-none focus:border-idea-blue"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-roo-orange px-6 py-3 font-heading text-base font-medium text-white hover:opacity-95 disabled:opacity-50"
        >
          {loading ? "Checking..." : "Track Order"}
        </button>
      </form>

      {error && (
        <p className="mt-4 rounded-2xl bg-red-50 p-4 text-sm text-red-700">
          {error}
        </p>
      )}

      {order && (
        <div className="mt-6 rounded-3xl border border-sky/30 bg-sunshine/25 p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-semibold text-ink">
              {order.order_number}
            </h2>
            <span className="rounded-full bg-idea-blue px-3 py-1 font-heading text-xs font-medium uppercase text-white">
              {order.status}
            </span>
          </div>
          <p className="mt-1 text-xs text-ink/70">
            Placed on {new Date(order.created_at).toLocaleDateString("en-IN")}
          </p>
          <ul className="mt-4 space-y-2 border-t border-sky/30 pt-4 text-sm">
            {order.order_items.map((item, idx) => (
              <li key={idx} className="flex justify-between">
                <span>
                  {item.product_name} ({item.variant_name}) × {item.quantity}
                </span>
                <span className="font-semibold">
                  {formatINR(item.unit_price_paise * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between border-t border-sky/30 pt-3 font-heading text-base font-semibold">
            <span>Total</span>
            <span className="text-roo-orange">
              {formatINR(order.total_paise)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
