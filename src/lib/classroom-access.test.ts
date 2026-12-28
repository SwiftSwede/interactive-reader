import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  alumniMayAccessSession,
  isPlacedWithoutGroup,
  isWaitingForPlacement,
  periodCoversSessionStart,
  staysOnMonthRoster,
} from "./classroom-access";

describe("periodCoversSessionStart", () => {
  test("includes a class inside the paid window", () => {
    assert.equal(
      periodCoversSessionStart("2026-09-15T18:00:00.000Z", [
        {
          startedAt: "2026-09-01T00:00:00.000Z",
          endedAt: "2026-09-30T23:59:59.000Z",
        },
      ]),
      true
    );
  });

  test("blocks a class after paid-through", () => {
    assert.equal(
      periodCoversSessionStart("2026-10-06T18:00:00.000Z", [
        {
          startedAt: "2026-09-01T00:00:00.000Z",
          endedAt: "2026-09-30T23:59:59.000Z",
        },
      ]),
      false
    );
  });
});

describe("isWaitingForPlacement", () => {
  test("active classroom student with no level is waiting", () => {
    assert.equal(
      isWaitingForPlacement({
        role: "student-classroom",
        subscriptionStatus: "active",
        classroomLevel: null,
      }),
      true
    );
  });

  test("a set level is not waiting, even with no group", () => {
    assert.equal(
      isWaitingForPlacement({
        role: "student-classroom",
        subscriptionStatus: "active",
        classroomLevel: "intermediate",
      }),
      false
    );
    assert.equal(
      isPlacedWithoutGroup(
        {
          role: "student-classroom",
          subscriptionStatus: "active",
          classroomLevel: "intermediate",
        },
        false
      ),
      true
    );
  });

  test("cancelled, teacher, and already-grouped students are not waiting", () => {
    assert.equal(
      isWaitingForPlacement({
        role: "student-classroom",
        subscriptionStatus: "cancelled",
        classroomLevel: null,
      }),
      false
    );
    assert.equal(
      isWaitingForPlacement({
        role: "teacher",
        subscriptionStatus: "active",
        classroomLevel: null,
      }),
      false
    );
    assert.equal(
      isPlacedWithoutGroup(
        {
          role: "student-classroom",
          subscriptionStatus: "active",
          classroomLevel: "pre-intermediate",
        },
        true
      ),
      false
    );
  });
});

describe("alumniMayAccessSession", () => {
  test("PayPal alumni with no Stripe periods keep an enrolled month", () => {
    assert.equal(
      alumniMayAccessSession({
        enrolledInCourse: true,
        sessionStartTime: "2026-09-15T18:00:00.000Z",
        periods: [],
      }),
      true
    );
  });

  test("alumni without enrollment or a paid window cannot open a new month", () => {
    assert.equal(
      alumniMayAccessSession({
        enrolledInCourse: false,
        sessionStartTime: "2026-10-06T18:00:00.000Z",
        periods: [],
      }),
      false
    );
  });

  test("Stripe alumni without enrollment still open a paid-window class", () => {
    assert.equal(
      alumniMayAccessSession({
        enrolledInCourse: false,
        sessionStartTime: "2026-09-15T18:00:00.000Z",
        periods: [
          {
            startedAt: "2026-09-01T00:00:00.000Z",
            endedAt: "2026-09-30T23:59:59.000Z",
          },
        ],
      }),
      true
    );
  });
});

describe("staysOnMonthRoster", () => {
  test("keeps an active student with no attendance yet", () => {
    assert.equal(
      staysOnMonthRoster({
        subscriptionStatus: "active",
        attendedCount: 0,
      }),
      true
    );
  });

  test("keeps a paused or cancelled student after one attended class", () => {
    assert.equal(
      staysOnMonthRoster({
        subscriptionStatus: "paused",
        attendedCount: 1,
      }),
      true
    );
    assert.equal(
      staysOnMonthRoster({
        subscriptionStatus: "cancelled",
        attendedCount: 4,
      }),
      true
    );
  });

  test("hides a paused or cancelled student with no attended class", () => {
    assert.equal(
      staysOnMonthRoster({
        subscriptionStatus: "paused",
        attendedCount: 0,
      }),
      false
    );
    assert.equal(
      staysOnMonthRoster({
        subscriptionStatus: "cancelled",
        attendedCount: 0,
      }),
      false
    );
  });
});
