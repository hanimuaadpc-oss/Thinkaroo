import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { formatINR } from "@/lib/format";
import { AdminCouponsClient } from "@/components/admin/AdminCouponsClient";

export const dynamic = "force-dynamic";

export default async function AdminCouponsPage() {
  const { session } = await requireAdmin("owner");
  if (!session) {
    redirect("/admin/login");
  }

  const admin = createAdminSupabase();
  let coupons: {
    id: string;
    code: string;
    discount_type: string;
    discount_value: number;
    min_order_paise: number;
    used_count: number;
    is_active: boolean;
  }[] = [];

  if (admin) {
    const { data } = await admin
      .from("coupons")
      .select("id, code, discount_type, discount_value, min_order_paise, used_count, is_active")
      .order("created_at", { ascending: false });
    coupons = data ?? [];
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="font-heading text-3xl font-semibold text-ink">Coupons</h1>
      <p className="mt-1 text-sm text-ink/75">
        Owner-only discount codes verified server-side during checkout.
      </p>

      <AdminCouponsClient />

      <div className="mt-8 overflow-x-auto rounded-3xl border border-sky/30 bg-white">
        {coupons.length === 0 ? (
          <p className="p-8 text-center text-sm text-ink/70">
            No coupons created yet.
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-sky/30 bg-sunshine/25 font-heading text-xs uppercase text-ink">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Discount</th>
                <th className="px-4 py-3">Min Order</th>
                <th className="px-4 py-3">Uses</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky/20">
              {coupons.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3 font-heading font-semibold text-ink">
                    {c.code}
                  </td>
                  <td className="px-4 py-3 text-roo-orange font-semibold">
                    {c.discount_type === "percent"
                      ? `${c.discount_value}%`
                      : formatINR(c.discount_value)}
                  </td>
                  <td className="px-4 py-3">
                    {formatINR(c.min_order_paise)}
                  </td>
                  <td className="px-4 py-3">{c.used_count}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-sky/25 px-2.5 py-0.5 text-xs font-semibold text-ink">
                      {c.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
