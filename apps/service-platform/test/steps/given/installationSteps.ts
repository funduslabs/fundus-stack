/**
 * @file `Given` step of a fresh installation: empty data stores of the
 * scenario's own, which the services it starts afterwards use.
 */
import { Given } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { startFreshInstallation } from "../../support/installation/startFreshInstallation.ts";

Given("a fresh installation", { timeout: 120_000 }, async function (this: PlatformWorld) {
  this.installation = await startFreshInstallation(this);
});
