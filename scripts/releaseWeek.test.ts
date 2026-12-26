// Tests of the times of the weekly release.
import { deepStrictEqual, strictEqual } from "node:assert/strict";
import { describe, it } from "node:test";
import { releaseWeek } from "./releaseWeek.ts";

const isOpen = (time: string) => releaseWeek(new Date(time)).isOpen;

void describe("releaseWeek", () => {
  void it("opens on Tuesday at 09:00 and closes on Thursday at 18:00 in winter", () => {
    strictEqual(isOpen("2026-12-29T07:59:59Z"), false);
    strictEqual(isOpen("2026-12-29T08:00:00Z"), true);
    strictEqual(isOpen("2026-12-31T16:59:59Z"), true);
    strictEqual(isOpen("2026-12-31T17:00:00Z"), false);
  });

  void it("opens and closes at the same German time in summer", () => {
    strictEqual(isOpen("2027-07-06T06:59:59Z"), false);
    strictEqual(isOpen("2027-07-06T07:00:00Z"), true);
    strictEqual(isOpen("2027-07-08T15:59:59Z"), true);
    strictEqual(isOpen("2027-07-08T16:00:00Z"), false);
  });

  void it("is closed from Friday to Monday", () => {
    for (const day of ["2027-01-01", "2027-01-02", "2027-01-03", "2027-01-04"]) {
      strictEqual(isOpen(`${day}T12:00:00Z`), false);
    }
  });

  void it("names the ISO week, also around the new year", () => {
    const weeks = ["2026-12-29", "2027-01-01", "2027-01-05", "2024-12-31", "2026-01-01"].map(
      (day) => releaseWeek(new Date(`${day}T12:00:00Z`)).week,
    );
    deepStrictEqual(weeks, ["2026-W53", "2026-W53", "2027-W01", "2025-W01", "2026-W01"]);
  });
});
