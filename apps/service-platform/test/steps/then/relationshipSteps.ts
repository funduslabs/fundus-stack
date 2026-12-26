/**
 * @file `Then` steps that read relationships through the authorisation API
 * (`GET /authz/relationships`), which answers from SpiceDB.
 */
import { interpolate, waitUntil } from "@fundusstack/testing-sdk/steps";
import { Then } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { listsRelationship } from "../../support/access/listsRelationship.ts";

Then(
  "the organization {string} lists the relationship {string}",
  async function (this: PlatformWorld, tenant: string, text: string) {
    const relationship = interpolate(text, this.values);
    await waitUntil(
      async () => ((await listsRelationship(this, { tenant, relationship })) === true ? true : undefined),
      { timeoutMs: 10_000, intervalMs: 250, description: `"${tenant}" to list ${relationship}` },
    );
  },
);

Then(
  "the organization {string} lists no relationship {string}",
  async function (this: PlatformWorld, tenant: string, text: string) {
    const relationship = interpolate(text, this.values);
    await waitUntil(
      async () => ((await listsRelationship(this, { tenant, relationship })) === false ? true : undefined),
      { timeoutMs: 10_000, intervalMs: 250, description: `"${tenant}" to stop listing ${relationship}` },
    );
  },
);
