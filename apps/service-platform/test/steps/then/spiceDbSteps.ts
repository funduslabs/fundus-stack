/**
 * @file `Then` steps that inspect SpiceDB: the schema the service wrote and
 * relationships the outbox dispatcher wrote.
 */
import { interpolate, waitUntil } from "@fundusstack/testing";
import { ok } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { callTestSpiceDb } from "../../support/spiceDb/callTestSpiceDb.ts";
import { hasRelationship } from "../../support/spiceDb/hasRelationship.ts";

Then("the SpiceDB schema defines {string}", async function (this: PlatformWorld, list: string) {
  const answer = await callTestSpiceDb(this.environment.spiceDb, { path: "/v1/schema/read", body: {} });
  const schema = String(answer["schemaText"]);
  for (const definition of list.split(",").map((name) => name.trim())) {
    ok(
      new RegExp(`definition ${definition} \\{`, "u").test(schema),
      `The schema has no definition ${definition}:\n${schema}`,
    );
  }
});

Then("the SpiceDB schema does not define {string}", async function (this: PlatformWorld, name: string) {
  const answer = await callTestSpiceDb(this.environment.spiceDb, { path: "/v1/schema/read", body: {} });
  const schema = String(answer["schemaText"]);
  ok(!schema.includes(`definition ${name} {`), `The schema defines ${name}:\n${schema}`);
});

Then("SpiceDB has the relationship {string}", async function (this: PlatformWorld, text: string) {
  const relationship = interpolate(text, this.values);
  await waitUntil(
    async () => ((await hasRelationship(this.environment.spiceDb, relationship)) ? true : undefined),
    {
      timeoutMs: 10_000,
      description: `SpiceDB to have ${relationship}`,
    },
  );
});

Then("SpiceDB has no relationship {string}", async function (this: PlatformWorld, text: string) {
  const relationship = interpolate(text, this.values);
  await waitUntil(
    async () => ((await hasRelationship(this.environment.spiceDb, relationship)) ? undefined : true),
    {
      timeoutMs: 10_000,
      description: `SpiceDB to lose ${relationship}`,
    },
  );
});
