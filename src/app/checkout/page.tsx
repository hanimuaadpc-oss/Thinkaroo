"use client";

import { useState } from "react";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/format";

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, cartSubtotalPaise, clearCart } = useStore();
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [line1, setLine1] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const shippingPaise = cartSubtotalPaise >= 69900 ? 0 : 6900;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/checkout/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          couponCode: couponCode || undefined,
          shippingAddress: { fullName, phone, line1, city, state, pincode },
          items: cart.map((i) => ({
            variantId: i.variantId,
            quantity: i.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unable to start checkout.");
        setLoading(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: data.amountPaise,
        currency: data.currency,
        name: "Thinkaroo",
        description: `Order ${data.orderNumber}`,
        order_id: data.razorpayOrderId,
        prefill: { name: fullName, email, contact: phone },
        theme: { color: "#F47B20" },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verRes = await fetch("/api/checkout/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });
          if (verRes.ok) {
            clearCart();
            router.push(`/orders/track?order=${data.orderNumber}`);
          } else {
            setError("Payment verification failed. Please contact support.");
          }
        },
      });
      rzp.open();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" />
      <h1 className="font-heading text-3xl font-semibold text-ink">Checkout</h1>

      <form
        onSubmit={handleCheckout}
        className="mt-8 grid gap-8 md:grid-cols-3"
      >
        <div className="space-y-4 rounded-3xl border border-sky/30 bg-white p-6 md:col-span-2">
          <h2 className="font-heading text-lg font-semibold text-ink">
            Shipping Details
          </h2>
          <input
            type="email"
            required
            placeholder="Email for order updates"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-2xl border border-sky/40 px-4 py-2.5 text-sm outline-none focus:border-idea-blue"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              required
              placeholder="Full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-2xl border border-sky/40 px-4 py-2.5 text-sm outline-none focus:border-idea-blue"
            />
            <input
              type="tel"
              required
              placeholder="Phone number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-2xl border border-sky/40 px-4 py-2.5 text-sm outline-none focus:border-idea-blue"
            />
          </div>
          <input
            type="text"
            required
            placeholder="Address line 1"
            value={line1}
            onChange={(e) => setLine1(e.target.value)}
            className="w-full rounded-2xl border border-sky/40 px-4 py-2.5 text-sm outline-none focus:border-idea-blue"
          />
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              type="text"
              required
              placeholder="City"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full rounded-2xl border border-sky/40 px-4 py-2.5 text-sm outline-none focus:border-idea-blue"
            />
            <input
              type="text"
              required
              placeholder="State"
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="w-full rounded-2xl border border-sky/40 px-4 py-2.5 text-sm outline-none focus:border-idea-blue"
            />
            <input
              type="text"
              required
              placeholder="PIN Code"
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
              className="w-full rounded-2xl border border-sky/40 px-4 py-2.5 text-sm outline-none focus:border-idea-blue"
            />
          </div>
          <input
            type="text"
            placeholder="Coupon code (optional)"
            value={couponCode}
            onChange={(e) => setCouponCode(e.target.value)}
            className="w-full rounded-2xl border border-sky/40 px-4 py-2.5 text-sm outline-none focus:border-idea-blue"
          />
        </div>

        <div className="h-fit rounded-3xl border border-sky/30 bg-sunshine/25 p-6">
          <h2 className="font-heading text-lg font-semibold text-ink">
            Summary
          </h2>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatINR(cartSubtotalPaise)}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping</span>
              <span>
                {shippingPaise === 0 ? "Free" : formatINR(shippingPaise)}
              </span>
            </div>
            <div className="flex justify-between border-t border-sky/30 pt-2 font-heading text-base font-semibold">
              <span>Total</span>
              <span className="text-roo-orange">
                {formatINR(cartSubtotalPaise + shippingPaise)}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || cart.length === 0}
            className="mt-6 w-full rounded-full bg-roo-orange px-6 py-3 font-heading text-base font-medium text-white hover:opacity-95 disabled:opacity-50"
          >
            {loading ? "Starting Razorpay..." : "Pay with Razorpay"}
          </button>

          {error && (
            <p className="mt-3 rounded-2xl bg-red-50 p-3 text-xs text-red-700">
              {error}
            </p>
          )}
        </div>
      </form>
    </div>
  );
}
