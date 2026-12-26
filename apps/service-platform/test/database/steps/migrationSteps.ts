/**
 * @file Database test (policy 06 § 6.6) of the migrations: the records of
 * the applied ones.
 */
import { useDatabase } from "@fundusstack/testing-sdk/environment";
import { equal } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import { countMigrations } from "../../support/database/countMigrations.ts";
import { superuserUrl } from "../../support/database/superuserUrl.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

Then("every migration was applied once", async function (this: PlatformWorld) {
  const rows = await useDatabase(
    superuserUrl(this),
    (sql) => sql<{ hash: string }[]>`select hash from platform.__drizzle_migrations`,
  );
  equal(rows.length, countMigrations(), "Not every migration was recorded exactly once.");
  equal(new Set(rows.map((row) => row.hash)).size, rows.length, "A migration was applied twice.");
});
