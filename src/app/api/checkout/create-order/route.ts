import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import { z } from "zod";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";

const checkoutSchema = z.object({
  email: z.string().email(),
  couponCode: z.string().trim().optional(),
  shippingAddress: z.object({
    fullName: z.string().trim().min(2),
    phone: z.string().trim().min(10).max(15),
    line1: z.string().trim().min(4),
    line2: z.string().trim().optional(),
    city: z.string().trim().min(2),
    state: z.string().trim().min(2),
    pincode: z.string().trim().regex(/^[1-9][0-9]{5}$/, "Invalid Indian pincode"),
  }),
  items: z
    .array(
      z.object({
        variantId: z.string().min(1),
        quantity: z.number().int().min(1).max(20),
      })
    )
    .min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check your shipping details and cart." },
        { status: 400 }
      );
    }

    const admin = createAdminSupabase();
    if (!admin) {
      return NextResponse.json(
        { error: "Database not configured" },
        { status: 503 }
      );
    }

    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      return NextResponse.json(
        { error: "Razorpay keys not configured" },
        { status: 503 }
      );
    }

    // Fetch authoritative prices & stock from DB
    const variantIds = parsed.data.items.map((i) => i.variantId);
    const { data: variants, error: varErr } = await admin
      .from("product_variants")
      .select("id, product_id, name, price_paise, stock_qty, product:products(name)")
      .in("id", variantIds);

    if (varErr || !variants || variants.length === 0) {
      return NextResponse.json(
        { error: "Selected items are unavailable." },
        { status: 400 }
      );
    }

    let subtotalPaise = 0;
    const orderItems: {
      product_id: string;
      variant_id: string;
      product_name: string;
      variant_name: string;
      unit_price_paise: number;
      quantity: number;
    }[] = [];

    for (const item of parsed.data.items) {
      const v = variants.find((x) => x.id === item.variantId);
      if (!v || v.stock_qty < item.quantity) {
        return NextResponse.json(
          { error: `Insufficient stock for ${v?.name ?? "item"}.` },
          { status: 400 }
        );
      }
      subtotalPaise += v.price_paise * item.quantity;
      const prodObj = v.product as unknown as { name: string } | null;
      orderItems.push({
        product_id: v.product_id,
        variant_id: v.id,
        product_name: prodObj?.name ?? "Stationery",
        variant_name: v.name,
        unit_price_paise: v.price_paise,
        quantity: item.quantity,
      });
    }

    // Server-side coupon calculation
    let discountPaise = 0;
    let appliedCoupon: string | null = null;
    if (parsed.data.couponCode) {
      const { data: coupon } = await admin
        .from("coupons")
        .select("*")
        .eq("code", parsed.data.couponCode.toUpperCase())
        .eq("is_active", true)
        .maybeSingle();

      if (
        coupon &&
        subtotalPaise >= coupon.min_order_paise &&
        (!coupon.expires_at || new Date(coupon.expires_at) > new Date()) &&
        (!coupon.max_uses || coupon.used_count < coupon.max_uses)
      ) {
        discountPaise =
          coupon.discount_type === "percent"
            ? Math.floor((subtotalPaise * coupon.discount_value) / 100)
            : Math.min(coupon.discount_value, subtotalPaise);
        appliedCoupon = coupon.code;
      }
    }

    const shippingPaise = subtotalPaise - discountPaise >= 69900 ? 0 : 6900;
    const totalPaise = Math.max(100, subtotalPaise - discountPaise + shippingPaise);

    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
    const orderNumber = `THK-${Date.now().toString().slice(-6)}`;

    const rzpOrder = await razorpay.orders.create({
      amount: totalPaise,
      currency: "INR",
      receipt: orderNumber,
    });

    const supabase = await createServerSupabase();
    const { data: authData } = supabase
      ? await supabase.auth.getUser()
      : { data: { user: null } };

    const { data: order, error: ordErr } = await admin
      .from("orders")
      .insert({
        order_number: orderNumber,
        user_id: authData.user?.id ?? null,
        guest_email: parsed.data.email,
        shipping_address: parsed.data.shippingAddress,
        subtotal_paise: subtotalPaise,
        discount_paise: discountPaise,
        shipping_paise: shippingPaise,
        total_paise: totalPaise,
        coupon_code: appliedCoupon,
        status: "pending",
        razorpay_order_id: rzpOrder.id,
      })
      .select()
      .single();

    if (ordErr || !order) {
      return NextResponse.json(
        { error: "Could not create order." },
        { status: 500 }
      );
    }

    await admin
      .from("order_items")
      .insert(orderItems.map((oi) => ({ ...oi, order_id: order.id })));

    return NextResponse.json({
      orderId: order.id,
      orderNumber,
      razorpayOrderId: rzpOrder.id,
      amountPaise: totalPaise,
      currency: "INR",
      keyId,
    });
  } catch {
    return NextResponse.json(
      { error: "Checkout initialization failed." },
      { status: 500 }
    );
  }
}
