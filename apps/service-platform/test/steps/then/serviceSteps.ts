/**
 * @file `Then` steps on service processes becoming ready.
 */
import { ok } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { waitForReadiness } from "../../support/service/waitForReadiness.ts";

Then("the service becomes ready", { timeout: 40_000 }, async function (this: PlatformWorld) {
  await waitForReadiness(this.environment.service.port);
});

Then("every replica becomes ready", { timeout: 40_000 }, async function (this: PlatformWorld) {
  await Promise.all(this.replicas.map((replica) => waitForReadiness(replica.port)));
});

Then("the service did not start", function (this: PlatformWorld) {
  ok(this.startFailure !== undefined, "The service started.");
  ok(this.startFailure.includes("exited with code"), `The service did not exit:\n${this.startFailure}`);
});

Then("its log says {string}", function (this: PlatformWorld, message: string) {
  ok(
    this.startFailure?.includes(message) === true,
    `The log does not say "${message}":\n${this.startFailure}`,
  );
});
