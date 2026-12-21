import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { Resend } from "resend";
import { ORDERABLE_PRODUCTS as SHOP_PRODUCTS, MAX_QTY, MAX_LINES } from "@/data/shop";
import { writeClient } from "@/lib/sanity/write-client";

function esc(v: unknown) {
  return String(v ?? "")
    .slice(0, 500)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function row(label: string, value: string) {
  return `<tr><td style="padding:6px 12px;color:#999;font-size:13px;white-space:nowrap">${label}</td><td style="padding:6px 12px;color:#fff;font-size:13px">${value}</td></tr>`;
}

interface InItem {
  productId?: unknown;
  size?: unknown;
  qty?: unknown;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (body.website) return NextResponse.json({ success: true }); // honeypot

    const name = String(body.name ?? "").trim().slice(0, 120);
    const email = String(body.email ?? "").trim().slice(0, 120);
    const phone = String(body.phone ?? "").trim().slice(0, 40);
    const note = String(body.note ?? "").trim().slice(0, 1000);
    const rawItems: InItem[] = Array.isArray(body.items) ? body.items.slice(0, MAX_LINES) : [];

    if (!name || !/.+@.+\..+/.test(email) || rawItems.length === 0) {
      return NextResponse.json({ error: "Required fields missing" }, { status: 400 });
    }

    // Check every line against the catalog; prices come from the server.
    const items = [];
    for (const it of rawItems) {
      const product = SHOP_PRODUCTS.find((p) => p.id === it.productId);
      const qty = Math.floor(Number(it.qty));
      const size = String(it.size ?? "");
      if (!product || !(qty >= 1 && qty <= MAX_QTY)) {
        return NextResponse.json({ error: "Invalid item" }, { status: 400 });
      }
      if (product.sizes && !product.sizes.includes(size)) {
        return NextResponse.json({ error: "Size required" }, { status: 400 });
      }
      items.push({
        _key: randomUUID().slice(0, 12),
        _type: "orderItem",
        productId: product.id,
        name: product.name,
        size: product.sizes ? size : "",
        qty,
        unitPrice: product.price,
      });
    }

    const total = items.reduce((sum, i) => sum + (i.unitPrice ?? 0) * i.qty, 0);
    const hasPriceOnRequest = items.some((i) => i.unitPrice === null);
    const orderNo = randomUUID().slice(0, 6).toUpperCase();

    let saved = false;
    try {
      await writeClient.create({
        _id: `order.${orderNo}-${Date.now()}`,
        _type: "order",
        name,
        email,
        phone,
        items,
        total,
        hasPriceOnRequest,
        note,
        status: "Нова",
        createdAt: new Date().toISOString(),
      });
      saved = true;
    } catch {}

    const itemRows = items
      .map(
        (i) =>
          `<tr><td style="padding:6px 12px;color:#fff;font-size:13px">${i.qty}× ${esc(i.name)}${i.size ? ` <strong>(${esc(i.size)})</strong>` : ""}</td><td style="padding:6px 12px;color:#999;font-size:13px;text-align:right;white-space:nowrap">${i.unitPrice === null ? "по договор" : `${i.unitPrice * i.qty} ден.`}</td></tr>`,
      )
      .join("");

    const html = `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#111;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif">
  <div style="max-width:480px;margin:0 auto;padding:24px">
    <div style="text-align:center;padding:16px 0 20px;border-bottom:2px solid #C70000">
      <h1 style="margin:0;color:#fff;font-size:18px;font-weight:700;letter-spacing:1px">НОВА НАРАЧКА #${orderNo}</h1>
      <p style="margin:4px 0 0;color:#666;font-size:11px">Фан шоп · borecbasketball.mk/shop</p>
    </div>
    <table width="100%" style="margin:20px 0">${itemRows}
      <tr><td style="padding:10px 12px;color:#fff;font-size:14px;font-weight:700;border-top:1px solid #333">Вкупно</td><td style="padding:10px 12px;color:#C70000;font-size:14px;font-weight:700;text-align:right;border-top:1px solid #333">${total} ден.${hasPriceOnRequest ? " + дрес по договор" : ""}</td></tr>
    </table>
    <table width="100%" style="margin:20px 0">
      ${row("Име", esc(name))}
      ${row("Е-маил", `<a href="mailto:${esc(email)}" style="color:#C70000;text-decoration:none">${esc(email)}</a>`)}
      ${row("Телефон", esc(phone) || "–")}
      ${note ? row("Белешка", esc(note)) : ""}
    </table>
    ${saved ? "" : `<p style="color:#e67e22;font-size:12px;text-align:center">⚠ Нарачката не е зачувана во Sanity — зачувај го овој е-маил.</p>`}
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
        subject: `Нарачка #${orderNo}: ${name} · ${total} ден.${hasPriceOnRequest ? " + дрес" : ""}`,
        html,
      });
      emailed = !error;
    } catch {}

    if (!saved && !emailed) {
      return NextResponse.json({ error: "Failed" }, { status: 500 });
    }
    return NextResponse.json({ success: true, orderNo });
  } catch {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
