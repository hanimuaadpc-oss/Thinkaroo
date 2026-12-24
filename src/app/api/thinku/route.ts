import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getProducts } from "@/lib/catalog";
import { formatINR } from "@/lib/format";
import { checkRateLimit } from "@/lib/admin-auth";
import { createServerSupabase } from "@/lib/supabase/server";

const chatSchema = z.object({
  message: z.string().trim().min(1).max(500),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  if (!checkRateLimit(`thinku:${ip}`, 12, 60_000)) {
    return NextResponse.json(
      {
        reply:
          "You're sending messages a bit fast! Please wait a minute or reach us at /contact.",
      },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = chatSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid question." },
        { status: 400 }
      );
    }

    const products = await getProducts();
    const catalogContext = products
      .map(
        (p) =>
          `- ${p.name} (${formatINR(p.base_price_paise)}): ${p.description} [Link: /product/${p.slug}]`
      )
      .join("\n");

    // Check if signed-in user is asking about their order
    let orderContext = "";
    const supabase = await createServerSupabase();
    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const { data: orders } = await supabase
          .from("orders")
          .select("order_number, status, total_paise, created_at")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(3);
        if (orders && orders.length > 0) {
          orderContext =
            "\nSigned-in customer's recent orders:\n" +
            orders
              .map(
                (o) =>
                  `- ${o.order_number}: ${o.status}, ${formatINR(o.total_paise)}`
              )
              .join("\n");
        }
      }
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      // Grounded fallback when GEMINI_API_KEY is not configured
      const q = parsed.data.message.toLowerCase();
      const matches = products
        .filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q) ||
            (q.includes("gift") && p.is_gift_set)
        )
        .slice(0, 3);

      if (matches.length > 0) {
        const list = matches
          .map(
            (m) =>
              `• ${m.name} (${formatINR(m.base_price_paise)}) — /product/${m.slug}`
          )
          .join("\n");
        return NextResponse.json({
          reply: `Here are some stationery picks from our catalog:\n${list}`,
        });
      }

      return NextResponse.json({
        reply:
          "I'm Thinku! I can help you find notebooks, gel pens, stickers, and gift sets, or answer shipping (₹69, free over ₹699) and 7-day return questions. Need more help? Visit /contact.",
      });
    }

    const systemPrompt = `You are Thinku, the friendly shopping assistant for Thinkaroo (thinkaroo.in), an Indian cute stationery store.
Rules:
1. Answer ONLY from the real catalog and policies below. NEVER invent products, prices, or discounts.
2. Always include the exact product link (e.g. /product/slug) when recommending a product.
3. Shipping policy: ₹69 standard shipping across India, free shipping on orders ₹699 and above. Delivery in 3–6 business days.
4. Returns policy: 7-day easy replacement or refund for damaged or wrong items via hello@thinkaroo.in.
5. Only share order details if they appear in the signed-in customer's recent orders below. Otherwise direct them to /orders/track or /account.
6. If you cannot answer, suggest contacting us at /contact.

Catalog:
${catalogContext}
${orderContext}`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [
                { text: `${systemPrompt}\n\nCustomer: ${parsed.data.message}` },
              ],
            },
          ],
        }),
      }
    );

    const data = await res.json();
    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ??
      "I couldn't process that right now. Please visit /contact for help.";

    return NextResponse.json({ reply });
  } catch {
    return NextResponse.json(
      {
        reply:
          "Something went wrong. Please reach out to us at /contact for help!",
      },
      { status: 500 }
    );
  }
}
