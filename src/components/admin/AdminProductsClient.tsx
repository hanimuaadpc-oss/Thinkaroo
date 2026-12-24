"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function AdminProductsClient() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [priceRupees, setPriceRupees] = useState("");
  const [isNewArrival, setIsNewArrival] = useState(true);
  const [isBestseller, setIsBestseller] = useState(false);
  const [isGiftSet, setIsGiftSet] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    const basePricePaise = Math.round(Number(priceRupees) * 100);
    if (!Number.isFinite(basePricePaise) || basePricePaise < 100) {
      setMessage("Please enter a valid price in INR (at least ₹1).");
      setSaving(false);
      return;
    }

    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          basePricePaise,
          isNewArrival,
          isBestseller,
          isGiftSet,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error ?? "Failed to add product.");
      } else {
        setMessage(`Added "${data.product.name}".`);
        setName("");
        setDescription("");
        setPriceRupees("");
        router.refresh();
      }
    } catch {
      setMessage("Network error while adding product.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-6 grid gap-4 rounded-3xl border border-sky/30 bg-sunshine/20 p-6 sm:grid-cols-2"
    >
      <h2 className="font-heading text-lg font-semibold text-ink sm:col-span-2">
        Add New Product
      </h2>
      <input
        type="text"
        required
        placeholder="Product name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="rounded-2xl border border-sky/40 bg-white px-4 py-2.5 text-sm outline-none focus:border-idea-blue"
      />
      <input
        type="number"
        required
        min={1}
        step="0.01"
        placeholder="Base price (INR)"
        value={priceRupees}
        onChange={(e) => setPriceRupees(e.target.value)}
        className="rounded-2xl border border-sky/40 bg-white px-4 py-2.5 text-sm outline-none focus:border-idea-blue"
      />
      <textarea
        placeholder="Short description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows={2}
        className="rounded-2xl border border-sky/40 bg-white px-4 py-2.5 text-sm outline-none focus:border-idea-blue sm:col-span-2"
      />
      <div className="flex flex-wrap items-center gap-4 text-sm sm:col-span-2">
        <label className="flex items-center gap-1.5">
          <input
            type="checkbox"
            checked={isNewArrival}
            onChange={(e) => setIsNewArrival(e.target.checked)}
          />
          New Arrival
        </label>
        <label className="flex items-center gap-1.5">
          <input
            type="checkbox"
            checked={isBestseller}
            onChange={(e) => setIsBestseller(e.target.checked)}
          />
          Bestseller
        </label>
        <label className="flex items-center gap-1.5">
          <input
            type="checkbox"
            checked={isGiftSet}
            onChange={(e) => setIsGiftSet(e.target.checked)}
          />
          Gift Set
        </label>
        <button
          type="submit"
          disabled={saving}
          className="ml-auto rounded-full bg-roo-orange px-6 py-2 font-heading text-sm font-medium text-white hover:opacity-95 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Add Product"}
        </button>
      </div>
      {message && (
        <p className="text-xs font-semibold text-ink sm:col-span-2">{message}</p>
      )}
    </form>
  );
}
