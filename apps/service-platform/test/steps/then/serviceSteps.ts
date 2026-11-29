/**
 * @file `Then` steps on service processes becoming ready.
 */
import { Then } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { waitForReadiness } from "../../support/service/waitForReadiness.ts";

Then("the service becomes ready", { timeout: 40_000 }, async function (this: PlatformWorld) {
  await waitForReadiness(this.environment.service.port);
});

Then("every replica becomes ready", { timeout: 40_000 }, async function (this: PlatformWorld) {
  await Promise.all(this.replicas.map((replica) => waitForReadiness(replica.port)));
});
