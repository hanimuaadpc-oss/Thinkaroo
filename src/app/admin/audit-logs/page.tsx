import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { createAdminSupabase } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function AdminAuditLogsPage() {
  const { session } = await requireAdmin("owner");
  if (!session) {
    redirect("/admin/login");
  }

  const admin = createAdminSupabase();
  let logs: {
    id: string;
    actor_role: string;
    action: string;
    entity_type: string;
    entity_id: string | null;
    details: Record<string, unknown>;
    created_at: string;
  }[] = [];

  if (admin) {
    const { data } = await admin
      .from("audit_logs")
      .select("id, actor_role, action, entity_type, entity_id, details, created_at")
      .order("created_at", { ascending: false })
      .limit(100);
    logs = data ?? [];
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-heading text-3xl font-semibold text-ink">
        Audit Logs
      </h1>
      <p className="mt-1 text-sm text-ink/75">
        Immutable record of admin actions (owner-only).
      </p>

      <div className="mt-8 overflow-x-auto rounded-3xl border border-sky/30 bg-white">
        {logs.length === 0 ? (
          <p className="p-8 text-center text-sm text-ink/70">
            No audit events recorded yet.
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-sky/30 bg-sunshine/25 font-heading text-xs uppercase text-ink">
              <tr>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Entity</th>
                <th className="px-4 py-3">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky/20">
              {logs.map((log) => (
                <tr key={log.id}>
                  <td className="px-4 py-3 text-xs text-ink/70">
                    {new Date(log.created_at).toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-3 font-semibold uppercase text-xs">
                    {log.actor_role}
                  </td>
                  <td className="px-4 py-3 font-heading text-ink">
                    {log.action}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {log.entity_type} {log.entity_id ? `(${log.entity_id})` : ""}
                  </td>
                  <td className="px-4 py-3 text-xs text-ink/70">
                    {JSON.stringify(log.details)}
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
