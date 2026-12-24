import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin, logAdminAction } from "@/lib/admin-auth";
import { createAdminSupabase } from "@/lib/supabase/admin";

const couponSchema = z.object({
  code: z.string().trim().min(3).max(32).toUpperCase(),
  discountType: z.enum(["percent", "fixed_paise"]),
  discountValue: z.number().int().positive(),
  minOrderPaise: z.number().int().min(0).default(0),
});

export async function POST(req: NextRequest) {
  const { session, error, status } = await requireAdmin("owner");
  if (!session) return NextResponse.json({ error }, { status });

  const body = await req.json();
  const parsed = couponSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid coupon" }, { status: 400 });
  }

  const admin = createAdminSupabase();
  if (!admin) {
    return NextResponse.json({ error: "DB not configured" }, { status: 503 });
  }

  const { data, error: dbErr } = await admin
    .from("coupons")
    .insert({
      code: parsed.data.code,
      discount_type: parsed.data.discountType,
      discount_value: parsed.data.discountValue,
      min_order_paise: parsed.data.minOrderPaise,
    })
    .select()
    .single();

  if (dbErr) {
    return NextResponse.json({ error: dbErr.message }, { status: 500 });
  }

  await logAdminAction({
    actorId: session.userId,
    actorRole: session.role,
    action: "create_coupon",
    entityType: "coupon",
    entityId: data.id,
    details: { code: data.code },
  });

  return NextResponse.json({ coupon: data }, { status: 201 });
}
