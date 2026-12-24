import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { createAdminSupabase } from "@/lib/supabase/admin";

const verifySchema = z.object({
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      return NextResponse.json(
        { error: "Razorpay secret not configured" },
        { status: 503 }
      );
    }

    const expectedSig = crypto
      .createHmac("sha256", secret)
      .update(
        `${parsed.data.razorpay_order_id}|${parsed.data.razorpay_payment_id}`
      )
      .digest("hex");

    if (expectedSig !== parsed.data.razorpay_signature) {
      return NextResponse.json(
        { error: "Invalid payment signature" },
        { status: 400 }
      );
    }

    const admin = createAdminSupabase();
    if (!admin) {
      return NextResponse.json({ error: "DB not configured" }, { status: 503 });
    }

    const { data: order } = await admin
      .from("orders")
      .select("id, order_number, status")
      .eq("razorpay_order_id", parsed.data.razorpay_order_id)
      .single();

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (order.status === "pending") {
      await admin
        .from("orders")
        .update({
          status: "paid",
          razorpay_payment_id: parsed.data.razorpay_payment_id,
        })
        .eq("id", order.id);
    }

    return NextResponse.json({
      verified: true,
      orderNumber: order.order_number,
    });
  } catch {
    return NextResponse.json(
      { error: "Payment verification failed" },
      { status: 500 }
    );
  }
}
