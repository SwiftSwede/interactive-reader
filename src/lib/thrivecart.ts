import { timingSafeEqual } from "node:crypto";
import { parsePriceIdList } from "@/lib/stripe";
import type { CourseLevel } from "@/types";

export type ThrivecartNotice = {
  event: string;
  secret: string;
  email: string;
  name: string;
  productIds: string[];
  webhookId: string;
};

const PURCHASE_EVENTS = new Set([
  "order.success",
  "order.subscription_payment",
]);

export function isThrivecartPurchaseEvent(event: string): boolean {
  return PURCHASE_EVENTS.has(event);
}

export function secretsMatch(provided: string, expected: string): boolean {
  const left = Buffer.from(provided);
  const right = Buffer.from(expected);
  if (left.length === 0 || left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

function emptyNotice(): ThrivecartNotice {
  return {
    event: "",
    secret: "",
    email: "",
    name: "",
    productIds: [],
    webhookId: "",
  };
}

function pushId(ids: string[], value: unknown) {
  if (value == null) return;
  if (Array.isArray(value)) {
    for (const item of value) pushId(ids, item);
    return;
  }
  if (typeof value === "object") {
    for (const item of Object.values(value as Record<string, unknown>)) {
      pushId(ids, item);
    }
    return;
  }
  const text = String(value).trim();
  if (!text) return;
  ids.push(text);
  for (const token of text.split(",")) {
    const piece = token.trim();
    if (piece && piece !== text) ids.push(piece);
  }
}

function uniqueIds(ids: string[]): string[] {
  return [...new Set(ids.map((id) => id.trim()).filter(Boolean))];
}

function noticeFromRecord(row: Record<string, unknown>): ThrivecartNotice {
  const customer =
    row.customer && typeof row.customer === "object"
      ? (row.customer as Record<string, unknown>)
      : null;
  const emailRaw =
    (typeof customer?.email === "string" ? customer.email : null) ??
    (typeof row["customer[email]"] === "string"
      ? (row["customer[email]"] as string)
      : "");
  const flat = (key: string) =>
    typeof row[key] === "string" ? (row[key] as string) : "";
  const nameRaw =
    (typeof customer?.name === "string" ? customer.name : null) ??
    (flat("customer[name]") || null) ??
    "";
  const first =
    (typeof customer?.firstname === "string" ? customer.firstname : "") ||
    flat("customer[firstname]");
  const last =
    (typeof customer?.lastname === "string" ? customer.lastname : "") ||
    flat("customer[lastname]");
  const joined = [first, last].filter(Boolean).join(" ").trim();
  const ids: string[] = [];
  pushId(ids, row.base_product);
  pushId(ids, row.purchase_map);
  pushId(ids, row.purchase_map_flat);
  return {
    event: typeof row.event === "string" ? row.event : "",
    secret:
      typeof row.thrivecart_secret === "string" ? row.thrivecart_secret : "",
    email: emailRaw.trim().toLowerCase(),
    name: (nameRaw || joined).trim(),
    productIds: uniqueIds(ids),
    webhookId: String(row.webhook_id ?? row.order_id ?? ""),
  };
}

function formToRecord(raw: string): Record<string, unknown> {
  const params = new URLSearchParams(raw);
  const row: Record<string, unknown> = {};
  const lists = new Map<string, string[]>();
  for (const [key, value] of params.entries()) {
    const listKey = key.replace(/\[\]$/, "").replace(/\[\d+\]$/, "");
    if (key.includes("[")) {
      const bucket = lists.get(listKey) ?? [];
      bucket.push(value);
      lists.set(listKey, bucket);
      if (key.startsWith("customer[")) {
        row[key] = value;
      }
      continue;
    }
    row[key] = value;
  }
  for (const [key, values] of lists) {
    if (row[key] == null) row[key] = values;
  }
  return row;
}

export function parseThrivecartNotice(
  raw: string,
  contentType: string | null
): ThrivecartNotice {
  const trimmed = raw.trim();
  if (!trimmed) return emptyNotice();
  const json =
    (contentType ?? "").includes("application/json") || trimmed.startsWith("{");
  if (json) {
    const parsed: unknown = JSON.parse(trimmed);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return emptyNotice();
    }
    return noticeFromRecord(parsed as Record<string, unknown>);
  }
  return noticeFromRecord(formToRecord(trimmed));
}

function idVariants(id: string): string[] {
  const trimmed = id.trim();
  if (!trimmed) return [];
  const variants = [trimmed];
  const prefixed = /^product-(.+)$/i.exec(trimmed);
  if (prefixed?.[1]) variants.push(prefixed[1]);
  else if (/^\d+$/.test(trimmed)) variants.push(`product-${trimmed}`);
  return variants;
}

/** First listed product that matches a Circle offer. Pre-intermediate wins a tie. */
export function courseLevelForThrivecartProduct(
  productIds: string[]
): CourseLevel | null {
  const pre = parsePriceIdList(process.env.THRIVECART_PRODUCT_PRE_INTERMEDIATE);
  const mid = parsePriceIdList(process.env.THRIVECART_PRODUCT_INTERMEDIATE);
  for (const id of productIds) {
    for (const variant of idVariants(id)) {
      if (pre.has(variant)) return "pre-intermediate";
      if (mid.has(variant)) return "intermediate";
    }
  }
  return null;
}
