/**
 * @file A database of the scenario's own on the run's PostgreSQL, which the
 * database steps and the replicas of the scenario use instead of the run's,
 * dropped after the scenario.
 */
import { useDatabase } from "@fundusstack/testing-sdk/environment";
import { After, Given } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

Given("an empty database", async function (this: PlatformWorld) {
  const database = `scenario_${this.scenarioId}`;
  const { postgres } = this.environment;
  await useDatabase(postgres.url, async (sql) => {
    await sql`create database ${sql(database)}`;
    await sql`grant create on database ${sql(database)} to ${sql(postgres.owner.user)}`;
  });
  this.database = database;
});

After({ timeout: 30_000 }, async function (this: PlatformWorld) {
  const { database } = this;
  if (database === undefined) return;
  await Promise.all(this.replicas.splice(0).map((replica) => replica.stop()));
  await useDatabase(this.environment.postgres.url, (sql) => sql`drop database ${sql(database)} with (force)`);
});
