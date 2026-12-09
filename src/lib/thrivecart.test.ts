import assert from "node:assert/strict";
import { test } from "node:test";
import {
  courseLevelForThrivecartProduct,
  isThrivecartPurchaseEvent,
  parseThrivecartNotice,
  secretsMatch,
} from "./thrivecart";

test("purchase events are the success charges only", () => {
  assert.equal(isThrivecartPurchaseEvent("order.success"), true);
  assert.equal(isThrivecartPurchaseEvent("order.subscription_payment"), true);
  assert.equal(isThrivecartPurchaseEvent("order.refund"), false);
  assert.equal(isThrivecartPurchaseEvent("order.subscription_cancelled"), false);
});

test("secret compare rejects a different length and a mismatch", () => {
  assert.equal(secretsMatch("secret-word", "secret-word"), true);
  assert.equal(secretsMatch("secret-word", "other-word!"), false);
  assert.equal(secretsMatch("", "secret-word"), false);
  assert.equal(secretsMatch("short", "secret-word"), false);
});

test("form body keeps the secret, email, and product id", () => {
  const notice = parseThrivecartNotice(
    "event=order.success&thrivecart_secret=abc&base_product=12&customer%5Bemail%5D=Israel%40Example.com&customer%5Bname%5D=Israel&webhook_id=99&purchase_map_flat=product-12%2C+bump-3",
    "application/x-www-form-urlencoded"
  );
  assert.equal(notice.event, "order.success");
  assert.equal(notice.secret, "abc");
  assert.equal(notice.email, "israel@example.com");
  assert.equal(notice.name, "Israel");
  assert.equal(notice.webhookId, "99");
  assert.ok(notice.productIds.includes("12"));
  assert.ok(notice.productIds.includes("product-12"));
});

test("json body reads a nested customer", () => {
  const notice = parseThrivecartNotice(
    JSON.stringify({
      event: "order.subscription_payment",
      thrivecart_secret: "abc",
      base_product: 8,
      customer: { email: "a@b.co", name: "Ana Luz" },
      order_id: 4,
    }),
    "application/json"
  );
  assert.equal(notice.email, "a@b.co");
  assert.equal(notice.name, "Ana Luz");
  assert.deepEqual(notice.productIds, ["8"]);
  assert.equal(notice.webhookId, "4");
});

test("an empty ping has no event", () => {
  const notice = parseThrivecartNotice("", "application/x-www-form-urlencoded");
  assert.equal(notice.event, "");
});

test("product lists map either id style, pre-intermediate first", () => {
  const previousPre = process.env.THRIVECART_PRODUCT_PRE_INTERMEDIATE;
  const previousMid = process.env.THRIVECART_PRODUCT_INTERMEDIATE;
  process.env.THRIVECART_PRODUCT_PRE_INTERMEDIATE = "8, product-10";
  process.env.THRIVECART_PRODUCT_INTERMEDIATE = "12";
  try {
    assert.equal(courseLevelForThrivecartProduct(["12"]), "intermediate");
    assert.equal(courseLevelForThrivecartProduct(["product-12"]), "intermediate");
    assert.equal(courseLevelForThrivecartProduct(["8"]), "pre-intermediate");
    assert.equal(
      courseLevelForThrivecartProduct(["product-10"]),
      "pre-intermediate"
    );
    assert.equal(courseLevelForThrivecartProduct(["99"]), null);
    assert.equal(
      courseLevelForThrivecartProduct(["8", "12"]),
      "pre-intermediate"
    );
  } finally {
    if (previousPre == null) delete process.env.THRIVECART_PRODUCT_PRE_INTERMEDIATE;
    else process.env.THRIVECART_PRODUCT_PRE_INTERMEDIATE = previousPre;
    if (previousMid == null) delete process.env.THRIVECART_PRODUCT_INTERMEDIATE;
    else process.env.THRIVECART_PRODUCT_INTERMEDIATE = previousMid;
  }
});
