/**
 * @file `Then` step on the migration files: their dates, read from the
 * journal of the migrations, not from a database.
 */
import { equal } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import { readMigrationDates } from "../../support/database/readMigrationDates.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

Then("every migration is dated after the one before it", function (this: PlatformWorld) {
  const late = readMigrationDates().filter(
    (date, index, dates) => index > 0 && date <= (dates[index - 1] ?? 0),
  );
  equal(late.length, 0, "An upgraded database skips a migration dated before the one it follows.");
});
