import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { createAdminSupabase } from "@/lib/supabase/admin";

export async function POST(req: NextRequest) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return NextResponse.json(
      { error: "Webhook secret not configured" },
      { status: 503 }
    );
  }

  const rawBody = await req.text();
  const signature = req.headers.get("x-razorpay-signature") ?? "";

  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");

  if (expected !== signature) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const event = JSON.parse(rawBody);
  if (event.event === "payment.captured") {
    const payment = event.payload?.payment?.entity;
    const rzpOrderId = payment?.order_id;
    const rzpPaymentId = payment?.id;

    const admin = createAdminSupabase();
    if (admin && rzpOrderId) {
      await admin
        .from("orders")
        .update({ status: "paid", razorpay_payment_id: rzpPaymentId })
        .eq("razorpay_order_id", rzpOrderId)
        .eq("status", "pending");
    }
  }

  return NextResponse.json({ received: true });
}
