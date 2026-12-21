import { NextResponse } from "next/server";
import { Resend } from "resend";
import { PREORDER } from "@/data/preorder";
import { writeClient, getPreorderCount } from "@/lib/sanity/write-client";

export const dynamic = "force-dynamic";

function esc(v: unknown) {
  return String(v ?? "")
    .slice(0, 200)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function row(label: string, value: string) {
  return `<tr><td style="padding:6px 12px;color:#999;font-size:13px;white-space:nowrap">${label}</td><td style="padding:6px 12px;color:#fff;font-size:13px">${value}</td></tr>`;
}

// Live "spots left" for the page counter.
export async function GET() {
  try {
    const count = await getPreorderCount();
    return NextResponse.json({ spotsLeft: Math.max(0, PREORDER.limit - count) });
  } catch {
    return NextResponse.json({ error: "Unavailable" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const size = String(body.size ?? "").trim();
    const ref = String(body.ref ?? "").trim().slice(0, 40);

    // Honeypot: bots fill hidden fields.
    if (body.website) return NextResponse.json({ success: true });

    if (!name || !email || !size || !/.+@.+\..+/.test(email)) {
      return NextResponse.json({ error: "Required fields missing" }, { status: 400 });
    }

    // Claim a numbered slot. `create` fails if the ID exists, so two people
    // submitting at the same moment can't both get the same slot.
    let slot = 0;
    for (let n = (await getPreorderCount()) + 1; n <= PREORDER.limit; n++) {
      try {
        await writeClient.create({
          _id: `preorder.${PREORDER.productId}.${n}`,
          _type: "preorder",
          productId: PREORDER.productId,
          name: name.slice(0, 120),
          email: email.slice(0, 120),
          phone: phone.slice(0, 40),
          size: size.slice(0, 40),
          price: PREORDER.salePrice,
          ref,
          createdAt: new Date().toISOString(),
        });
        slot = n;
        break;
      } catch (err) {
        const status = (err as { statusCode?: number }).statusCode;
        if (status !== 409) throw err; // 409 = slot already taken, try the next one
      }
    }

    if (!slot) {
      return NextResponse.json({ error: "Sold out", spotsLeft: 0 }, { status: 409 });
    }

    const html = `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#111;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif">
  <div style="max-width:480px;margin:0 auto;padding:24px">
    <div style="text-align:center;padding:16px 0 20px;border-bottom:2px solid #C70000">
      <h1 style="margin:0;color:#fff;font-size:18px;font-weight:700;letter-spacing:1px">НОВА ПРЕДНАРАЧКА · ${slot}/${PREORDER.limit}</h1>
      <p style="margin:4px 0 0;color:#666;font-size:11px">«${PREORDER.name}» · Courtside ексклузива</p>
    </div>
    <table width="100%" style="margin:20px 0">
      ${row("Име", esc(name))}
      ${row("Е-маил", `<a href="mailto:${esc(email)}" style="color:#C70000;text-decoration:none">${esc(email)}</a>`)}
      ${row("Телефон", esc(phone) || "–")}
      ${row("Големина", `<strong>${esc(size)}</strong>`)}
      ${row("Цена", `${PREORDER.salePrice} ден.`)}
      ${row("Извор", esc(ref) || "–")}
    </table>
    <p style="margin:0;text-align:center;font-size:11px;color:#444">Испратено преку borecbasketball.mk/courtside</p>
  </div>
</body>
</html>`.trim();

    try {
      const resend = new Resend(process.env.RESEND_API_KEY);
      await resend.emails.send({
        from: "Borec Website <onboarding@resend.dev>",
        to: process.env.CONTACT_EMAIL!,
        replyTo: email,
        subject: `Преднарачка ${slot}/${PREORDER.limit}: ${name} · ${size}`,
        html,
      });
    } catch {
      // The order is already saved in Sanity; don't fail the buyer over the email.
    }

    return NextResponse.json({ success: true, slot, spotsLeft: PREORDER.limit - slot });
  } catch {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
