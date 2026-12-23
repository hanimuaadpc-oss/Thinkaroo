"use client";

import { useState } from "react";

const STATUSES = [
  "pending",
  "paid",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
];

export function AdminOrderStatusSelect({
  orderId,
  initialStatus,
  isOwner,
}: {
  orderId: string;
  initialStatus: string;
  isOwner: boolean;
}) {
  const [status, setStatus] = useState(initialStatus);
  const [saving, setSaving] = useState(false);

  const handleChange = async (next: string) => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, status: next }),
      });
      if (res.ok) {
        setStatus(next);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <select
      value={status}
      disabled={saving}
      onChange={(e) => handleChange(e.target.value)}
      className="rounded-full border border-sky/40 bg-white px-3 py-1 text-xs font-semibold text-ink outline-none focus:border-idea-blue disabled:opacity-50"
    >
      {STATUSES.filter((s) => s !== "refunded" || isOwner || status === "refunded").map(
        (s) => (
          <option key={s} value={s}>
            {s.toUpperCase()}
          </option>
        )
      )}
    </select>
  );
}
