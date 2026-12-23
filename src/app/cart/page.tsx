"use client";

import Link from "next/link";
import { Minus, Plus, Trash2, ArrowRight } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/format";

export default function CartPage() {
  const { cart, updateQty, removeFromCart, cartSubtotalPaise } = useStore();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="font-heading text-3xl font-semibold text-ink">
        Your Cart
      </h1>

      {cart.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-sky/30 bg-sunshine/25 p-10 text-center">
          <p className="font-heading text-lg text-ink">Your cart is empty.</p>
          <p className="mt-1 text-sm text-ink/75">
            Hop into the shop to find cute notebooks, pens, and gift sets.
          </p>
          <Link
            href="/shop"
            className="mt-5 inline-block rounded-full bg-roo-orange px-6 py-3 font-heading text-sm font-medium text-white"
          >
            Shop stationery
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 md:grid-cols-3">
          <div className="space-y-4 md:col-span-2">
            {cart.map((item) => (
              <div
                key={item.variantId}
                className="flex items-center justify-between gap-4 rounded-3xl border border-sky/30 bg-white p-4"
              >
                <div>
                  <Link
                    href={`/product/${item.slug}`}
                    className="font-heading text-base font-semibold text-ink hover:text-roo-orange"
                  >
                    {item.productName}
                  </Link>
                  <p className="text-xs text-ink/70">{item.variantName}</p>
                  <p className="mt-1 font-heading text-sm font-semibold text-roo-orange">
                    {formatINR(item.pricePaise)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateQty(item.variantId, item.quantity - 1)}
                    aria-label="Decrease quantity"
                    className="rounded-full border border-sky/40 p-1.5 text-ink hover:bg-sunshine/40"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-6 text-center font-heading text-sm">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQty(item.variantId, item.quantity + 1)}
                    aria-label="Increase quantity"
                    className="rounded-full border border-sky/40 p-1.5 text-ink hover:bg-sunshine/40"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.variantId)}
                    aria-label="Remove item"
                    className="ml-2 rounded-full p-1.5 text-ink/60 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="h-fit rounded-3xl border border-sky/30 bg-sunshine/20 p-6">
            <h2 className="font-heading text-lg font-semibold text-ink">
              Order Summary
            </h2>
            <div className="mt-4 flex justify-between text-sm">
              <span>Subtotal</span>
              <span className="font-heading font-semibold">
                {formatINR(cartSubtotalPaise)}
              </span>
            </div>
            <p className="mt-2 text-xs text-ink/70">
              Shipping and coupons are calculated securely at checkout.
            </p>
            <Link
              href="/checkout"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-roo-orange px-6 py-3 font-heading text-base font-medium text-white hover:opacity-95"
            >
              Checkout <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
