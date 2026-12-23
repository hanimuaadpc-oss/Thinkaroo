import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { formatINR } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const { session } = await requireAdmin("staff");
  if (!session) {
    redirect("/admin/login");
  }

  const admin = createAdminSupabase();
  let totalSalesPaise = 0;
  let orderCount = 0;
  let lowStockCount = 0;

  if (admin) {
    const [{ data: orders }, { data: lowStock }] = await Promise.all([
      admin
        .from("orders")
        .select("total_paise, status")
        .in("status", ["paid", "packed", "shipped", "delivered"]),
      admin.from("product_variants").select("id").lte("stock_qty", 5),
    ]);
    orderCount = orders?.length ?? 0;
    totalSalesPaise =
      orders?.reduce((sum, o) => sum + (o.total_paise ?? 0), 0) ?? 0;
    lowStockCount = lowStock?.length ?? 0;
  }

  const isOwner = session.role === "owner";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-semibold text-ink">
            Thinkaroo Admin
          </h1>
          <p className="text-sm text-ink/75">
            Signed in as {session.email} ({session.role})
          </p>
        </div>
      </div>

      {/* Metrics */}
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl border border-sky/30 bg-sunshine/30 p-6">
          <p className="text-xs font-semibold uppercase text-ink/70">
            Total Sales
          </p>
          <p className="mt-2 font-heading text-3xl font-semibold text-ink">
            {formatINR(totalSalesPaise)}
          </p>
        </div>
        <div className="rounded-3xl border border-sky/30 bg-sky/20 p-6">
          <p className="text-xs font-semibold uppercase text-ink/70">
            Paid Orders
          </p>
          <p className="mt-2 font-heading text-3xl font-semibold text-ink">
            {orderCount}
          </p>
        </div>
        <div className="rounded-3xl border border-sky/30 bg-apricot/25 p-6">
          <p className="text-xs font-semibold uppercase text-ink/70">
            Low Stock Variants (≤ 5)
          </p>
          <p className="mt-2 font-heading text-3xl font-semibold text-roo-orange">
            {lowStockCount}
          </p>
        </div>
      </div>

      {/* Role-based Navigation */}
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/admin/products"
          className="rounded-3xl border border-sky/30 bg-white p-6 hover:border-roo-orange"
        >
          <h2 className="font-heading text-lg font-semibold text-ink">
            Products & Stock
          </h2>
          <p className="mt-1 text-sm text-ink/75">
            Manage products, variants, images, and inventory.
          </p>
        </Link>

        <Link
          href="/admin/orders"
          className="rounded-3xl border border-sky/30 bg-white p-6 hover:border-roo-orange"
        >
          <h2 className="font-heading text-lg font-semibold text-ink">
            Orders & Fulfillment
          </h2>
          <p className="mt-1 text-sm text-ink/75">
            Update order statuses{isOwner ? " and process refunds" : ""}.
          </p>
        </Link>

        {isOwner && (
          <>
            <Link
              href="/admin/coupons"
              className="rounded-3xl border border-sky/30 bg-white p-6 hover:border-roo-orange"
            >
              <h2 className="font-heading text-lg font-semibold text-ink">
                Coupons
              </h2>
              <p className="mt-1 text-sm text-ink/75">
                Create and manage discount codes.
              </p>
            </Link>
            <Link
              href="/admin/categories"
              className="rounded-3xl border border-sky/30 bg-white p-6 hover:border-roo-orange"
            >
              <h2 className="font-heading text-lg font-semibold text-ink">
                Categories & Banners
              </h2>
              <p className="mt-1 text-sm text-ink/75">
                Organize categories and home page hero banners.
              </p>
            </Link>
            <Link
              href="/admin/audit-logs"
              className="rounded-3xl border border-sky/30 bg-white p-6 hover:border-roo-orange"
            >
              <h2 className="font-heading text-lg font-semibold text-ink">
                Audit Logs
              </h2>
              <p className="mt-1 text-sm text-ink/75">
                Review all admin actions and security events.
              </p>
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
