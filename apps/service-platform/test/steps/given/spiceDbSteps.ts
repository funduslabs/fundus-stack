/**
 * @file `Given` steps that change what SpiceDB holds behind the service's
 * back. The `After` hook writes the relationships again.
 */
import { Given } from "@cucumber/cucumber";
import { interpolate } from "@fundusstack/testing";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { writeTestRelationships } from "../../support/spiceDb/writeTestRelationships.ts";

Given(
  "SpiceDB loses the relationship {string} until the scenario ends",
  async function (this: PlatformWorld, text: string) {
    const relationship = interpolate(text, this.values);
    this.removedRelationships.push(relationship);
    await writeTestRelationships(this.environment.spiceDb, {
      operation: "delete",
      relationships: [relationship],
    });
  },
);
