import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createAdminSupabase } from "@/lib/supabase/admin";

const trackSchema = z.object({
  orderNumber: z.string().trim().min(3).max(40),
  email: z.string().trim().email(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = trackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid order number and email." },
        { status: 400 }
      );
    }

    const admin = createAdminSupabase();
    if (!admin) {
      return NextResponse.json(
        { error: "Order tracking requires database configuration." },
        { status: 503 }
      );
    }

    const { data: order, error } = await admin
      .from("orders")
      .select(
        "order_number, status, total_paise, created_at, guest_email, order_items(product_name, variant_name, quantity, unit_price_paise)"
      )
      .eq("order_number", parsed.data.orderNumber.toUpperCase())
      .ilike("guest_email", parsed.data.email)
      .maybeSingle();

    if (error || !order) {
      return NextResponse.json(
        { error: "No matching order found for that order number and email." },
        { status: 404 }
      );
    }

    return NextResponse.json({ order });
  } catch {
    return NextResponse.json(
      { error: "Unable to look up order right now." },
      { status: 500 }
    );
  }
}
