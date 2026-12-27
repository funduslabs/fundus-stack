/**
 * @file Steps of a hand-over that SpiceDB did not get: the relationship of
 * the owner is missing, or the outbox of the demo cannot be worked off.
 */
import { createUuidV7 } from "@fundusstack/platform-sdk/core";
import { interpolate } from "@fundusstack/testing-sdk/steps";
import { useDatabase } from "@fundusstack/testing-sdk/environment";
import { Given } from "@cucumber/cucumber";
import { superuserUrl } from "../../support/database/superuserUrl.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requireTenant } from "../../support/requireTenant.ts";
import { writeTestRelationships } from "../../support/spiceDb/writeTestRelationships.ts";

/** A relation no schema has, so that SpiceDB refuses the change. */
const UNKNOWN_RELATION = "unknown_relation";

Given("SpiceDB never got the relationship {string}", async function (this: PlatformWorld, template: string) {
  await writeTestRelationships(this.environment.spiceDb, {
    operation: "delete",
    relationships: [interpolate(template, this.values)],
  });
});

Given(
  "the outbox of tenant {string} holds a relationship change that SpiceDB refuses",
  async function (this: PlatformWorld, alias: string) {
    const { id } = requireTenant(this, alias);
    const relationship = {
      resource: { type: "tenant", id },
      relation: UNKNOWN_RELATION,
      subject: { type: "user", id },
    };
    const payload = { kind: "relationshipWrite", updates: [{ operation: "touch", relationship }] };
    await useDatabase(
      superuserUrl(this),
      (sql) =>
        sql`insert into platform.outbox_message (tenant_id, id, payload) values (${id}, ${createUuidV7()}, ${sql.json(payload)})`,
    );
  },
);

Given(
  "the refused relationship change of tenant {string} is gone",
  async function (this: PlatformWorld, alias: string) {
    await useDatabase(
      superuserUrl(this),
      (sql) =>
        sql`delete from platform.outbox_message where tenant_id = ${requireTenant(this, alias).id} and payload::text like ${`%${UNKNOWN_RELATION}%`}`,
    );
  },
);
