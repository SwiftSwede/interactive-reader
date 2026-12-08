import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  applyVerifiedUserHeaders,
  readForwardedBrowsingUser,
} from "./forwarded-auth";

function bag(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial));
  return {
    values,
    get(name: string) {
      return values.get(name) ?? null;
    },
    set(name: string, value: string) {
      values.set(name, value);
    },
    delete(name: string) {
      values.delete(name);
    },
  };
}

const user = {
  id: "11111111-1111-4111-8111-111111111111",
  email: "gael@example.com",
  user_metadata: { display_name: "Gael" },
};

describe("applyVerifiedUserHeaders", () => {
  test("replaces a spoofed id with the user the proxy checked", () => {
    const headers = bag({ "x-auth-user-id": "not-a-user" });
    applyVerifiedUserHeaders(headers, user);
    assert.equal(headers.get("x-auth-user-id"), user.id);
    assert.equal(headers.get("x-auth-user-email"), "gael@example.com");
    assert.equal(headers.get("x-auth-display-name"), "Gael");
  });

  test("clears a spoofed id when nobody is logged in", () => {
    const headers = bag({
      "x-auth-user-id": user.id,
      "x-auth-user-email": "gael@example.com",
      "x-auth-display-name": "Gael",
    });
    applyVerifiedUserHeaders(headers, null);
    assert.equal(readForwardedBrowsingUser(headers), null);
  });
});

describe("readForwardedBrowsingUser", () => {
  test("reads the forwarded session", () => {
    const headers = bag();
    applyVerifiedUserHeaders(headers, user);
    assert.deepEqual(readForwardedBrowsingUser(headers), {
      id: user.id,
      email: "gael@example.com",
      displayName: "Gael",
    });
  });

  test("rejects an id that is not a user id", () => {
    const headers = bag({ "x-auth-user-id": "gael" });
    assert.equal(readForwardedBrowsingUser(headers), null);
  });
});
