/**
 * @file `When` steps that open the realtime event stream (`GET /events`)
 * as a principal; the stream stays open until the scenario ends.
 */
import { When } from "@cucumber/cucumber";
import { openScenarioEventStream } from "../../support/events/openScenarioEventStream.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

When(
  "{string} opens the event stream of tenant {string}",
  async function (this: PlatformWorld, principal: string, tenant: string) {
    await openScenarioEventStream(this, { principal, tenant, path: "/api/platform/v1/events" });
  },
);

When(
  "{string} opens the event stream {string} of tenant {string}",
  async function (this: PlatformWorld, principal: string, path: string, tenant: string) {
    await openScenarioEventStream(this, { principal, tenant, path });
  },
);
