/**
 * @file Steps for a platform of the scenario's own that also answers at an
 * internal address (`platform.internalAddress`) over mutual TLS, and for
 * the calls of a service straight to that address.
 */
import { Given, When } from "@cucumber/cucumber";
import { sendToInternalAddress } from "../../support/http/sendToInternalAddress.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { startInternalReplica } from "../../support/service/startInternalReplica.ts";

Given(
  "the platform also answers at its internal address over mutual TLS",
  { timeout: 90_000 },
  async function (this: PlatformWorld) {
    await startInternalReplica(this);
  },
);

When(
  "a service sends {word} {string} to the internal address",
  async function (this: PlatformWorld, method: string, path: string) {
    const { headers, body } = this.pendingRequest;
    await sendToInternalAddress(this, { method, path, headers, ...(body === undefined ? {} : { body }) });
    this.pendingRequest = { headers: {} };
  },
);
