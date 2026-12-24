import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { formatINR } from "@/lib/format";
import { AdminOrderStatusSelect } from "@/components/admin/AdminOrderStatusSelect";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const { session } = await requireAdmin("staff");
  if (!session) {
    redirect("/admin/login");
  }

  const admin = createAdminSupabase();
  let orders: {
    id: string;
    order_number: string;
    guest_email: string | null;
    total_paise: number;
    status: string;
    created_at: string;
  }[] = [];

  if (admin) {
    const { data } = await admin
      .from("orders")
      .select("id, order_number, guest_email, total_paise, status, created_at")
      .order("created_at", { ascending: false })
      .limit(100);
    orders = data ?? [];
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-heading text-3xl font-semibold text-ink">
        Orders &amp; Fulfillment
      </h1>
      <p className="mt-1 text-sm text-ink/75">
        Update fulfillment statuses. Only owners can mark orders as refunded.
      </p>

      <div className="mt-8 overflow-x-auto rounded-3xl border border-sky/30 bg-white">
        {orders.length === 0 ? (
          <p className="p-8 text-center text-sm text-ink/70">
            No orders yet.
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-sky/30 bg-sunshine/25 font-heading text-xs uppercase text-ink">
              <tr>
                <th className="px-4 py-3">Order #</th>
                <th className="px-4 py-3">Customer Email</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky/20">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="px-4 py-3 font-heading font-semibold text-ink">
                    {o.order_number}
                  </td>
                  <td className="px-4 py-3 text-ink/80">
                    {o.guest_email ?? "—"}
                  </td>
                  <td className="px-4 py-3 font-heading text-roo-orange">
                    {formatINR(o.total_paise)}
                  </td>
                  <td className="px-4 py-3 text-xs text-ink/70">
                    {new Date(o.created_at).toLocaleDateString("en-IN")}
                  </td>
                  <td className="px-4 py-3">
                    <AdminOrderStatusSelect
                      orderId={o.id}
                      initialStatus={o.status}
                      isOwner={session.role === "owner"}
                    />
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
