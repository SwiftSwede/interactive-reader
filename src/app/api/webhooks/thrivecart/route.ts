import { enrollThrivecartPurchase } from "@/lib/thrivecart-billing";
import {
  isThrivecartPurchaseEvent,
  parseThrivecartNotice,
  secretsMatch,
} from "@/lib/thrivecart";

export const runtime = "nodejs";

/** Thrivecart pings HEAD while the webhook URL is saved. */
export function HEAD() {
  return new Response(null, { status: 200 });
}

export async function POST(request: Request) {
  const raw = await request.text();
  const contentType = request.headers.get("content-type");
  let notice;
  try {
    notice = parseThrivecartNotice(raw, contentType);
  } catch (error) {
    console.error(
      "thrivecart webhook parse failed:",
      error instanceof Error ? error.message : error
    );
    return new Response("Bad payload", { status: 400 });
  }

  // Setup ping has no event. Answer 200 so the URL can be saved.
  if (!notice.event) {
    return new Response(null, { status: 200 });
  }

  const secret = process.env.THRIVECART_WEBHOOK_SECRET;
  if (!secret) {
    console.error("thrivecart webhook missing secret");
    return new Response("Webhook not configured", { status: 500 });
  }

  // Thrivecart puts the secret word in the body (`thrivecart_secret`).
  // There is no HMAC header. A matching header is accepted if one is sent.
  const headerSecret =
    request.headers.get("x-thrivecart-signature") ??
    request.headers.get("thrivecart-signature") ??
    "";
  const provided = notice.secret || headerSecret;
  if (!secretsMatch(provided, secret)) {
    console.error("thrivecart webhook secret mismatch");
    return new Response("Invalid signature", { status: 401 });
  }

  if (!isThrivecartPurchaseEvent(notice.event)) {
    return Response.json({ received: true, ignored: true });
  }

  try {
    await enrollThrivecartPurchase(notice);
  } catch (error) {
    console.error(
      "thrivecart webhook handler failed",
      notice.webhookId,
      notice.event,
      error instanceof Error ? error.message : error
    );
    return new Response("Handler failed", { status: 500 });
  }

  return Response.json({ received: true });
}
