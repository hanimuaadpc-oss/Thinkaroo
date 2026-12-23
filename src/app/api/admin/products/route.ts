import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin, logAdminAction } from "@/lib/admin-auth";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { slugify } from "@/lib/format";

const createProductSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(2000).default(""),
  basePricePaise: z.number().int().min(100),
  categoryId: z.string().uuid().nullable().optional(),
  isNewArrival: z.boolean().optional(),
  isBestseller: z.boolean().optional(),
  isGiftSet: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  const { session, error, status } = await requireAdmin("staff");
  if (!session) return NextResponse.json({ error }, { status });

  const body = await req.json();
  const parsed = createProductSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid product input", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const admin = createAdminSupabase();
  if (!admin) {
    return NextResponse.json({ error: "DB not configured" }, { status: 503 });
  }

  const slug = `${slugify(parsed.data.name)}-${Date.now().toString(36)}`;
  const { data, error: dbErr } = await admin
    .from("products")
    .insert({
      name: parsed.data.name,
      slug,
      description: parsed.data.description,
      base_price_paise: parsed.data.basePricePaise,
      category_id: parsed.data.categoryId ?? null,
      is_new_arrival: parsed.data.isNewArrival ?? false,
      is_bestseller: parsed.data.isBestseller ?? false,
      is_gift_set: parsed.data.isGiftSet ?? false,
    })
    .select()
    .single();

  if (dbErr) {
    return NextResponse.json({ error: dbErr.message }, { status: 500 });
  }

  await logAdminAction({
    actorId: session.userId,
    actorRole: session.role,
    action: "create_product",
    entityType: "product",
    entityId: data.id,
    details: { name: data.name },
  });

  return NextResponse.json({ product: data }, { status: 201 });
}
