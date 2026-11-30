import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  cohortForNewMonth,
  coursesToArchive,
  normalizeGeneratedOccurrences,
} from "./generate-month";

describe("cohortForNewMonth", () => {
  test("a second group in a month that already has the usual one starts empty", () => {
    assert.equal(cohortForNewMonth("main", ["main"]), "extra");
  });

  test("the first group of a month keeps the usual horario", () => {
    assert.equal(cohortForNewMonth("main", []), "main");
  });

  test("choosing the other horario stays the other horario", () => {
    assert.equal(cohortForNewMonth("extra", ["main"]), "extra");
  });
});

describe("normalizeGeneratedOccurrences", () => {
  test("sorts by date so the moved class stays last", () => {
    const rows = normalizeGeneratedOccurrences([
      { sessionDate: "2026-12-29", startIso: "2026-12-29T23:00:00.000Z" },
      { sessionDate: "2026-12-01", startIso: "2026-12-01T23:00:00.000Z" },
      { sessionDate: "2026-12-03", startIso: "2026-12-03T23:00:00.000Z" },
    ]);
    assert.deepEqual(
      rows?.map((row) => row.sessionDate),
      ["2026-12-01", "2026-12-03", "2026-12-29"]
    );
  });

  test("rejects two classes on the same day", () => {
    assert.equal(
      normalizeGeneratedOccurrences([
        { sessionDate: "2026-12-29", startIso: "2026-12-29T23:00:00.000Z" },
        { sessionDate: "2026-12-29", startIso: "2026-12-29T23:00:00.000Z" },
      ]),
      null
    );
  });
});

describe("coursesToArchive", () => {
  test("archives only earlier months in this horario, not a same-month sibling", () => {
    const ids = coursesToArchive(
      [
        { id: "sep", monthKey: "2026-09", cohort: "main" },
        { id: "oct-a", monthKey: "2026-10", cohort: "main" },
        { id: "oct-new", monthKey: "2026-10", cohort: "main" },
      ],
      "2026-10",
      "oct-new",
      "main"
    );
    assert.deepEqual(ids, ["sep"]);
  });

  test("creating the other horario does not archive the usual one", () => {
    const ids = coursesToArchive(
      [
        { id: "oct-main", monthKey: "2026-10", cohort: "main" },
        { id: "oct-extra", monthKey: "2026-10", cohort: "extra" },
      ],
      "2026-11",
      "nov-extra",
      "extra"
    );
    assert.deepEqual(ids, ["oct-extra"]);
  });
});
