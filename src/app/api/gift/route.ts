import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { Resend } from "resend";
import { findGift } from "@/data/gifts";
import { PREORDER } from "@/data/preorder";
import { writeClient } from "@/lib/sanity/write-client";

function esc(v: unknown) {
  return String(v ?? "")
    .slice(0, 300)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const gift = findGift(String(body.code ?? ""));
    const size = String(body.size ?? "");
    const email = String(body.email ?? "").trim().slice(0, 120);

    if (!gift) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (!(PREORDER.sizes as readonly string[]).includes(size) || !/.+@.+\..+/.test(email)) {
      return NextResponse.json({ error: "Required fields missing" }, { status: 400 });
    }

    const orderNo = randomUUID().slice(0, 6).toUpperCase();
    const name = `${gift.recipient} (Secret Santa)`;

    let saved = false;
    try {
      await writeClient.create({
        _id: `order.gift-${orderNo}-${Date.now()}`,
        _type: "order",
        name,
        email,
        phone: "",
        items: [
          {
            _key: randomUUID().slice(0, 12),
            _type: "orderItem",
            productId: PREORDER.productId,
            name: `«${PREORDER.name}» дуксер`,
            size,
            qty: 1,
            unitPrice: 0,
          },
        ],
        total: 0,
        hasPriceOnRequest: false,
        note: "Secret Santa подарок — без наплата.",
        status: "Нова",
        createdAt: new Date().toISOString(),
      });
      saved = true;
    } catch {}

    const html = `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#111;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif">
  <div style="max-width:480px;margin:0 auto;padding:24px">
    <div style="text-align:center;padding:16px 0 20px;border-bottom:2px solid #C70000">
      <h1 style="margin:0;color:#fff;font-size:18px;font-weight:700;letter-spacing:1px">🎁 SECRET SANTA НАРАЧКА #${orderNo}</h1>
      <p style="margin:4px 0 0;color:#666;font-size:11px">Подарок · без наплата</p>
    </div>
    <table width="100%" style="margin:20px 0">
      <tr><td style="padding:6px 12px;color:#999;font-size:13px">За</td><td style="padding:6px 12px;color:#fff;font-size:13px">${esc(gift.recipient)}</td></tr>
      <tr><td style="padding:6px 12px;color:#999;font-size:13px">Производ</td><td style="padding:6px 12px;color:#fff;font-size:13px">«${PREORDER.name}» дуксер</td></tr>
      <tr><td style="padding:6px 12px;color:#999;font-size:13px">Големина</td><td style="padding:6px 12px;color:#fff;font-size:13px"><strong>${esc(size)}</strong></td></tr>
      <tr><td style="padding:6px 12px;color:#999;font-size:13px">Е-маил</td><td style="padding:6px 12px;color:#fff;font-size:13px">${esc(email)}</td></tr>
    </table>
    ${saved ? "" : `<p style="color:#e67e22;font-size:12px;text-align:center">⚠ Не е зачувано во Sanity — зачувај го овој е-маил.</p>`}
  </div>
</body>
</html>`.trim();

    let emailed = false;
    try {
      const resend = new Resend(process.env.RESEND_API_KEY);
      const { error } = await resend.emails.send({
        from: "Borec Website <onboarding@resend.dev>",
        to: process.env.CONTACT_EMAIL!,
        replyTo: email,
        subject: `🎁 Secret Santa: ${gift.recipient} · ${PREORDER.name} · ${size}`,
        html,
      });
      emailed = !error;
    } catch {}

    if (!saved && !emailed) return NextResponse.json({ error: "Failed" }, { status: 500 });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
