import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  classClockKey,
  courseMonthKey,
  formatDayTimePattern,
  isCourseInCurrentOrFutureMonth,
  isCourseInMonth,
  monthLabelFromYearMonth,
  sessionsInMonth,
  yearMonthFromIso,
} from "./teacher-month";

describe("yearMonthFromIso", () => {
  test("reads YYYY-MM from a calendar date", () => {
    assert.equal(yearMonthFromIso("2026-09-06"), "2026-09");
  });

  test("reads YYYY-MM from a timestamp", () => {
    assert.equal(yearMonthFromIso("2026-09-06T18:00:00.000Z"), "2026-09");
  });
});

describe("isCourseInMonth", () => {
  test("matches a course with a session_date in the month", () => {
    assert.equal(
      isCourseInMonth(
        [{ sessionDate: "2026-09-02" }, { sessionDate: "2026-08-28" }],
        "2026-07-01T00:00:00.000Z",
        "2026-09"
      ),
      true
    );
  });

  test("does not match a course whose sessions are all other months", () => {
    assert.equal(
      isCourseInMonth(
        [{ sessionDate: "2026-08-04" }],
        "2026-08-01T00:00:00.000Z",
        "2026-09"
      ),
      false
    );
  });

  test("matches a month that started on the last days of the previous month", () => {
    assert.equal(
      isCourseInMonth(
        [{ sessionDate: "2026-08-31" }],
        "2026-08-20T00:00:00.000Z",
        "2026-09"
      ),
      true
    );
  });

  test("does not treat a full previous month as this month just because it ended late", () => {
    assert.equal(
      isCourseInMonth(
        [{ sessionDate: "2026-08-04" }, { sessionDate: "2026-08-31" }],
        "2026-08-01T00:00:00.000Z",
        "2026-09"
      ),
      false
    );
  });

  test("falls back to created_at when there are no sessions", () => {
    assert.equal(
      isCourseInMonth([], "2026-09-01T12:00:00.000Z", "2026-09"),
      true
    );
    assert.equal(
      isCourseInMonth([], "2026-08-01T12:00:00.000Z", "2026-09"),
      false
    );
  });
});

describe("sessionsInMonth", () => {
  test("keeps only this month's rows", () => {
    const rows = sessionsInMonth(
      [
        { sessionDate: "2026-09-02", id: "a" },
        { sessionDate: "2026-08-28", id: "b" },
        { sessionDate: "2026-09-16", id: "c" },
      ],
      "2026-09"
    );
    assert.deepEqual(
      rows.map((row) => row.id),
      ["a", "c"]
    );
  });

  test("does not treat an October opener on Sep 30 as a September course", () => {
    const sessions = [
      { sessionDate: "2026-09-30" },
      { sessionDate: "2026-10-05" },
      { sessionDate: "2026-10-07" },
    ];
    assert.equal(
      isCourseInMonth(sessions, "2026-09-30T00:00:00.000Z", "2026-09"),
      false
    );
    assert.equal(
      isCourseInMonth(sessions, "2026-09-30T00:00:00.000Z", "2026-10"),
      true
    );
  });

  test("does not treat the next month's closing class as that month", () => {
    const sessions = [
      { sessionDate: "2026-10-07" },
      { sessionDate: "2026-10-28" },
      { sessionDate: "2026-11-02" },
    ];
    assert.equal(
      isCourseInMonth(sessions, "2026-10-01T00:00:00.000Z", "2026-11"),
      false
    );
    assert.deepEqual(
      sessionsInMonth(sessions, "2026-10").map((row) => row.sessionDate),
      ["2026-10-07", "2026-10-28", "2026-11-02"]
    );
  });

  test("includes a previous-month opener in the last three days", () => {
    const rows = sessionsInMonth(
      [
        { sessionDate: "2026-08-31", id: "opener" },
        { sessionDate: "2026-09-05", id: "next" },
      ],
      "2026-09"
    );
    assert.deepEqual(
      rows.map((row) => row.id),
      ["opener", "next"]
    );
  });
});

describe("classClockKey", () => {
  test("reads the Eastern wall clock, including winter time", () => {
    assert.equal(classClockKey("2026-12-02T01:00:00.000Z"), "20:00");
    assert.equal(classClockKey("2026-12-01T23:30:00.000Z"), "18:30");
  });
});

describe("formatDayTimePattern", () => {
  test("formats two weekdays and a shared time in Costa Rica", () => {
    const label = formatDayTimePattern(
      ["2026-09-09T00:00:00.000Z", "2026-09-11T00:00:00.000Z"],
      "America/Costa_Rica"
    );
    assert.equal(label, "Mar y Jue · 18:00");
  });

  test("returns empty string with no starts", () => {
    assert.equal(formatDayTimePattern([]), "");
  });
});

describe("isCourseInCurrentOrFutureMonth", () => {
  test("includes a future-month course so Este mes is not blank after early generate", () => {
    assert.equal(
      isCourseInCurrentOrFutureMonth(
        [{ sessionDate: "2026-10-06" }],
        "2026-09-22T00:00:00.000Z",
        "2026-09"
      ),
      true
    );
  });

  test("still matches the current month", () => {
    assert.equal(
      isCourseInCurrentOrFutureMonth(
        [{ sessionDate: "2026-09-02" }],
        "2026-09-01T00:00:00.000Z",
        "2026-09"
      ),
      true
    );
  });

  test("does not match a past month", () => {
    assert.equal(
      isCourseInCurrentOrFutureMonth(
        [{ sessionDate: "2026-08-04" }],
        "2026-08-01T00:00:00.000Z",
        "2026-09"
      ),
      false
    );
  });
});

describe("courseMonthKey", () => {
  test("uses the latest session_date", () => {
    assert.equal(
      courseMonthKey(
        [{ sessionDate: "2026-07-02" }, { sessionDate: "2026-09-16" }],
        "2026-01-01T00:00:00.000Z"
      ),
      "2026-09"
    );
  });

  test("falls back to created_at", () => {
    assert.equal(courseMonthKey([], "2026-08-15T00:00:00.000Z"), "2026-08");
  });

  test("attributes a last-day opener to the following month", () => {
    assert.equal(
      courseMonthKey(
        [{ sessionDate: "2026-08-31" }],
        "2026-08-20T00:00:00.000Z"
      ),
      "2026-09"
    );
  });

  test("keeps a short tail in the next month on this month", () => {
    assert.equal(
      courseMonthKey(
        [
          { sessionDate: "2026-10-07" },
          { sessionDate: "2026-10-12" },
          { sessionDate: "2026-11-02" },
        ],
        "2026-10-01T00:00:00.000Z"
      ),
      "2026-10"
    );
  });
});

describe("monthLabelFromYearMonth", () => {
  test("capitalizes the Spanish month", () => {
    assert.equal(monthLabelFromYearMonth("2026-09"), "Septiembre de 2026");
  });
});
