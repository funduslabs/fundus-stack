/**
 * @file Steps for a platform of the scenario's own that also answers at an
 * internal address (`platform.internalAddress`) over mutual TLS, and for
 * the calls of a service straight to that address.
 */
import { Given, Then, When } from "@cucumber/cucumber";
import { readJsonPointer } from "@fundusstack/testing-sdk/steps";
import { ok, strictEqual } from "node:assert/strict";
import { setTimeout as delay } from "node:timers/promises";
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

When(
  "a service sends {word} {string} to the internal address and holds back its end as {string}",
  async function (this: PlatformWorld, method: string, path: string, name: string) {
    const { headers, body } = this.pendingRequest;
    this.pendingRequest = { headers: {} };
    ok(body !== undefined, "Only a request with a body can hold back its end.");
    let release = (): void => {};
    const holdBack = new Promise<void>((resolve) => {
      release = resolve;
    });
    const sent = Promise.allSettled([sendToInternalAddress(this, { method, path, headers, body, holdBack })]);
    this.heldRequests.set(name, { release: () => release(), answer: sent.then(([answer]) => answer) });
    // Long enough for the platform to check its credential.
    await delay(1000);
  },
);

When("the rest of the request {string} arrives", async function (this: PlatformWorld, name: string) {
  const held = this.heldRequests.get(name);
  ok(held !== undefined, `No request is held back as ${name}.`);
  held.release();
  const answer = await held.answer;
  ok(answer.status === "fulfilled", `The request ${name} was cut off.`);
});

Then(
  "the platform answers the request {string} {int} {string}",
  async function (this: PlatformWorld, name: string, status: number, code: string) {
    const answer = await this.heldRequests.get(name)?.answer;
    ok(answer?.status === "fulfilled", `The request ${name} was not answered.`);
    strictEqual(answer.value.response.status, status);
    strictEqual(readJsonPointer(answer.value.response.json, "/errors/0/code"), code);
  },
);

When("the rest of the request {string} is sent", async function (this: PlatformWorld, name: string) {
  this.heldRequests.get(name)?.release();
  // Long enough for the platform to carry it out, if it still read it.
  await delay(500);
});
