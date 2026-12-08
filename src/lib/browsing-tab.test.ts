import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { browsingTabBarVisible, browsingTabForPath } from "./browsing-tab";

describe("browsingTabForPath", () => {
  test("maps the three tabs and leaves a lesson page alone", () => {
    assert.equal(browsingTabForPath("/dashboard"), "inicio");
    assert.equal(browsingTabForPath("/welcome"), "inicio");
    assert.equal(browsingTabForPath("/lessons"), "lecciones");
    assert.equal(browsingTabForPath("/tools/practica"), "herramientas");
    assert.equal(browsingTabForPath("/sounds/ae"), "herramientas");
    assert.equal(browsingTabForPath("/lesson/santa"), null);
    assert.equal(browsingTabForPath("/course/iplo"), null);
    assert.equal(browsingTabForPath("/profile"), null);
  });
});

describe("browsingTabBarVisible", () => {
  test("shows on browsing pages and hides on a lesson", () => {
    assert.equal(browsingTabBarVisible("/dashboard"), true);
    assert.equal(browsingTabBarVisible("/course/iplo"), true);
    assert.equal(browsingTabBarVisible("/profile"), true);
    assert.equal(browsingTabBarVisible("/lesson/santa"), false);
    assert.equal(browsingTabBarVisible("/teacher"), false);
  });
});
