// Tests of the check of migrationJournals.ts, which runs in `pnpm check:commits`.
import { deepStrictEqual, match, strictEqual } from "node:assert/strict";
import { describe, it } from "node:test";
import { skippedMigrations } from "./migrationJournals.ts";

const first = { tag: "0000_first", when: 100 };
const second = { tag: "0001_second", when: 200 };

void describe("skippedMigrations", () => {
  void it("accepts a journal that rises, also with new entries", () => {
    deepStrictEqual(skippedMigrations([first, second], [first, second]), []);
    deepStrictEqual(skippedMigrations([first, second, { tag: "0002_new", when: 201 }], [first, second]), []);
  });

  void it("accepts the first migrations of a service", () => {
    deepStrictEqual(skippedMigrations([first, second], []), []);
    deepStrictEqual(skippedMigrations([], []), []);
  });

  void it("refuses an entry that is not later than the one before it", () => {
    for (const when of [150, 200]) {
      const [failure = "", ...others] = skippedMigrations([first, second, { tag: "0002_new", when }], []);
      match(failure, /0002_new is not later than 0001_second/u);
      deepStrictEqual(others, []);
    }
  });

  void it("refuses a new entry that is older than one the target branch got meanwhile", () => {
    const failures = skippedMigrations([first, { tag: "0002_mine", when: 150 }], [first, second]);
    strictEqual(failures.length, 1);
    match(failures[0] ?? "", /0002_mine is not later than 0001_second, the newest of the target branch/u);
  });

  void it("refuses a higher number that was generated earlier", () => {
    const failures = skippedMigrations([first, second, { tag: "0009_mine", when: 150 }], [first, second]);
    strictEqual(failures.length, 2);
  });

  void it("refuses an entry of the target branch whose time was changed", () => {
    const failures = skippedMigrations([first, { ...second, when: 199 }], [first, second]);
    strictEqual(failures.length, 1);
  });
});
