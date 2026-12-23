import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin, logAdminAction } from "@/lib/admin-auth";
import { createAdminSupabase } from "@/lib/supabase/admin";

const updateStatusSchema = z.object({
  orderId: z.string().uuid(),
  status: z.enum([
    "pending",
    "paid",
    "packed",
    "shipped",
    "delivered",
    "cancelled",
    "refunded",
  ]),
});

export async function PATCH(req: NextRequest) {
  const { session, error, status } = await requireAdmin("staff");
  if (!session) return NextResponse.json({ error }, { status });

  const body = await req.json();
  const parsed = updateStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  // Only owners can mark an order refunded
  if (parsed.data.status === "refunded" && session.role !== "owner") {
    return NextResponse.json(
      { error: "Forbidden: Only owners can process refunds" },
      { status: 403 }
    );
  }

  const admin = createAdminSupabase();
  if (!admin) {
    return NextResponse.json({ error: "DB not configured" }, { status: 503 });
  }

  const { data, error: dbErr } = await admin
    .from("orders")
    .update({ status: parsed.data.status })
    .eq("id", parsed.data.orderId)
    .select()
    .single();

  if (dbErr) {
    return NextResponse.json({ error: dbErr.message }, { status: 500 });
  }

  await logAdminAction({
    actorId: session.userId,
    actorRole: session.role,
    action: "update_order_status",
    entityType: "order",
    entityId: parsed.data.orderId,
    details: { status: parsed.data.status },
  });

  return NextResponse.json({ order: data });
}
