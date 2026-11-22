import nodemailer from "nodemailer";
import QRCode from "qrcode";
import { sql } from "@/lib/db";
import { env } from "@/lib/env";
import { FEST_CONFIG, FEST_VENUE, LEGAL_ENTITY, SITE_URL } from "@/lib/fest";
import { formatRupees, GENERAL_PASS, getPass, NON_REFUNDABLE } from "@/lib/pass";

/*
 * The pass email, sent to the buyer once, when their order first becomes paid (lib/pass-orders.ts says when). It holds
 * the pass: its details and a QR code of the order's status page, which the entry desk scans to see the pass confirmed
 * by Cashfree. Server only. Mail goes out through Gmail's SMTP server from a college Google account:
 *
 *   SMTP_USER   the college Gmail address that sends the mail (the "from" address)
 *   SMTP_PASS   an app password for that account (Google Account > Security > App passwords), never its real password
 *
 * With either missing the email is skipped (and logged), so a sale never depends on it. pass_orders.emailed_at records
 * a sent email; a paid order without one is an email that failed.
 */

interface PaidOrder {
  order_id: string;
  pass: string;
  buyer_name: string;
  buyer_email: string;
  amount: number;
  coupon: string | null;
}

let transport: ReturnType<typeof nodemailer.createTransport> | null = null;
function mailer() {
  const user = env("SMTP_USER");
  const pass = env("SMTP_PASS");
  if (!user || !pass) return null;
  // an app password is shown by Google in groups of four ("abcd efgh ijkl mnop"): the spaces are not part of it
  transport ??= nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user, pass: pass.replace(/\s+/g, "") } });
  return { transport, from: `"${FEST_CONFIG.name}" <${user}>` };
}

const escape = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Sends the pass email for a paid order. Never throws: a failure is logged and leaves emailed_at empty. */
export async function sendPassEmail(orderId: string) {
  try {
    const m = mailer();
    if (!m) return console.warn(`[pass-email] SMTP_USER / SMTP_PASS are not set: no email for ${orderId}`);
    const [o] = (await sql()`
      SELECT order_id, pass, buyer_name, buyer_email, amount, coupon FROM pass_orders
      WHERE order_id = ${orderId} AND status = 'paid'`) as PaidOrder[];
    if (!o) return;

    const pass = getPass(o.pass) ?? GENERAL_PASS;
    const link = `${SITE_URL}/general-pass/status?order_id=${encodeURIComponent(o.order_id)}`;
    const qr = await QRCode.toBuffer(link, { width: 360, margin: 2, color: { dark: "#4a1424", light: "#ffffff" } });
    const rows: [string, string][] = [
      ["Pass", pass.name],
      ["Valid for", pass.validity],
      ["Name", o.buyer_name],
      ["Order ID", o.order_id],
      ...(o.coupon ? [["Coupon", o.coupon] as [string, string]] : []),
      ["Amount paid", o.amount === 0 ? `${formatRupees(0)} (free pass)` : formatRupees(o.amount)],
    ];

    const html = `<!doctype html><html><body style="margin:0;background:#f4ead6;font-family:Georgia,serif;color:#2b1018">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4ead6;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#fbf3e2;border:1px solid #e3cfa3">
<tr><td style="background:#4a1424;color:#ffe6a8;padding:20px 24px;font-size:22px">${escape(FEST_CONFIG.name)} · Your pass</td></tr>
<tr><td style="padding:24px">
<p style="margin:0 0 6px;font-size:26px;color:#4a1424">You're in, ${escape(o.buyer_name.split(" ")[0] ?? "")}!</p>
<p style="margin:0 0 18px;font-size:16px;line-height:1.45">Your ${escape(pass.name)} is confirmed. Show this QR code (or the order ID) with a photo ID at the entry desk.</p>
<p style="margin:0 0 18px;text-align:center"><img src="cid:pass-qr" width="200" height="200" alt="Your pass QR code" style="border:1px solid #e3cfa3"></p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:15px;border-top:1px dashed #b9976a">
${rows.map(([k, v]) => `<tr><td style="padding:7px 0;color:#6b4a52">${k}</td><td style="padding:7px 0;text-align:right;font-weight:bold;word-break:break-all">${escape(v)}</td></tr>`).join("")}
</table>
<p style="margin:20px 0 0;text-align:center"><a href="${link}" style="display:inline-block;background:#4a1424;color:#ffe6a8;padding:12px 20px;text-decoration:none;font-size:15px">View your pass</a></p>
<p style="margin:20px 0 0;font-size:14px;line-height:1.45">${escape(pass.perks.join(" · "))}</p>
<p style="margin:10px 0 0;font-size:14px;line-height:1.45">${escape(NON_REFUNDABLE)} A pass admits one person and cannot be resold; carry a valid photo ID matching this name.</p>
</td></tr>
<tr><td style="padding:16px 24px;border-top:1px solid #e3cfa3;font-size:12px;color:#6b4a52;line-height:1.5">
${escape(FEST_VENUE.fullAddress)}<br>Legal name: ${escape(LEGAL_ENTITY.name)} · ${escape(LEGAL_ENTITY.email)} · ${escape(LEGAL_ENTITY.phone)}
</td></tr></table></td></tr></table></body></html>`;

    const text = [
      `You're in! Your ${pass.name} for ${FEST_CONFIG.name} is confirmed.`,
      "",
      ...rows.map(([k, v]) => `${k}: ${v}`),
      "",
      `Your pass: ${link}`,
      "Show the QR code in this email (or the order ID) with a photo ID at the entry desk.",
      NON_REFUNDABLE,
      "",
      `Legal name: ${LEGAL_ENTITY.name} · ${LEGAL_ENTITY.email} · ${LEGAL_ENTITY.phone}`,
    ].join("\n");

    await m.transport.sendMail({
      from: m.from,
      to: o.buyer_email,
      subject: `Your ${FEST_CONFIG.name} ${pass.name} · ${o.order_id}`,
      text,
      html,
      attachments: [{ filename: "damru-pass-qr.png", content: qr, cid: "pass-qr" }],
    });
    await sql()`UPDATE pass_orders SET emailed_at = now() WHERE order_id = ${o.order_id}`;
  } catch (err) {
    console.error(`[pass-email] ${orderId}`, err);
  }
}
