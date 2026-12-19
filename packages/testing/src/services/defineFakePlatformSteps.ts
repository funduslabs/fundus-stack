import { ok, strictEqual } from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
import { Given, Then, When } from "@cucumber/cucumber";
import { parseRelationship } from "./parseRelationship.ts";
import { interpolate } from "./interpolate.ts";
import type { IFakePlatformSteps } from "../interfaces/IFakePlatformSteps.ts";
import type { IFakePlatformWorld } from "../interfaces/IFakePlatformWorld.ts";
import { DEFAULT_EVENT_TIMEOUT_MS } from "../constants/DEFAULT_EVENT_TIMEOUT_MS.ts";
import { QUIET_PERIOD_MS } from "../constants/QUIET_PERIOD_MS.ts";
import { addOrganization } from "./addOrganization.ts";
import { addPrincipal } from "./addPrincipal.ts";
import { callProduct } from "./callProduct.ts";
import { recorderOf } from "./recorderOf.ts";
import { waitForEvent } from "./waitForEvent.ts";
import { relationshipExists } from "./relationshipExists.ts";
import { requireOrganization } from "./requireOrganization.ts";
import { requirePrincipal } from "./requirePrincipal.ts";

/**
 * Registers the generic steps of a product's features against the fake
 * platform: organisations with the product enabled or not, users and service
 * accounts with permissions, relationships in SpiceDB, calls of the
 * product through the proxy as a principal (optionally through an
 * application, `act`), and assertions on the events the product delivered
 * and on SpiceDB. Call it once from a step file of the product; the world
 * must extend `FakePlatformWorld`, and `defineResponseSteps` covers the
 * responses.
 *
 * @param input - How calls are recorded for the API coverage gate and how long event assertions wait.
 */
export function defineFakePlatformSteps(input: IFakePlatformSteps = {}): void {
  const eventTimeoutMs = input.eventTimeoutMs ?? DEFAULT_EVENT_TIMEOUT_MS;

  Given(
    "the product {string} is enabled for the organization {string}",
    async function (this: IFakePlatformWorld, product: string, name: string) {
      await addOrganization(this, { name, product, isEnabled: true });
    },
  );

  Given(
    "the product {string} is not enabled for the organization {string}",
    async function (this: IFakePlatformWorld, product: string, name: string) {
      await addOrganization(this, { name, product });
    },
  );

  Given(
    "the product is not enabled any more for the organization {string}",
    async function (this: IFakePlatformWorld, name: string) {
      await this.fakePlatform.setProductEnabled(requireOrganization(this, name), false);
    },
  );

  Given(
    "the product is enabled again for the organization {string}",
    async function (this: IFakePlatformWorld, name: string) {
      await this.fakePlatform.setProductEnabled(requireOrganization(this, name), true);
    },
  );

  Given(
    "{string} is a user of {string}",
    async function (this: IFakePlatformWorld, name: string, organization: string) {
      await addPrincipal(this, { name, organization, type: "user" });
    },
  );

  Given(
    "{string} is a service account of {string}",
    async function (this: IFakePlatformWorld, name: string, organization: string) {
      await addPrincipal(this, { name, organization, type: "service_account" });
    },
  );

  Given(
    "{string} holds the permission {string}",
    async function (this: IFakePlatformWorld, name: string, permission: string) {
      await this.fakePlatform.grantPermission({ principalId: requirePrincipal(this, name).id, permission });
    },
  );

  Given("the relationship {string} exists", async function (this: IFakePlatformWorld, text: string) {
    const relationship = parseRelationship(interpolate(text, this.values));
    if (!relationship.isOk) throw new Error(relationship.error.detail);
    await this.fakePlatform.writeRelationships([relationship.value]);
  });

  When(
    "{string} calls {word} {string} on {string}",
    async function (this: IFakePlatformWorld, name: string, method: string, path: string, product: string) {
      await callProduct(this, { name, method, path, product, ...recorderOf(input) });
    },
  );

  When(
    "{string} calls {word} {string} on {string} with:",
    async function (
      this: IFakePlatformWorld,
      name: string,
      method: string,
      path: string,
      product: string,
      body: string,
    ) {
      await callProduct(this, { name, method, path, product, body, ...recorderOf(input) });
    },
  );

  When(
    "{string} calls {word} {string} on {string} through the application {string}",
    async function (
      this: IFakePlatformWorld,
      name: string,
      method: string,
      path: string,
      product: string,
      application: string,
    ) {
      await callProduct(this, { name, method, path, product, application, ...recorderOf(input) });
    },
  );

  Then(
    "the platform received the event {string}",
    { timeout: eventTimeoutMs + 5_000 },
    async function (this: IFakePlatformWorld, type: string) {
      await waitForEvent(this, { type, timeoutMs: eventTimeoutMs });
    },
  );

  Then(
    "the platform received the event {string} with:",
    { timeout: eventTimeoutMs + 5_000 },
    async function (this: IFakePlatformWorld, type: string, expected: string) {
      const shape: unknown = JSON.parse(interpolate(expected, this.values));
      await waitForEvent(this, { type, timeoutMs: eventTimeoutMs, shape });
    },
  );

  Then("the platform received no event {string}", async function (this: IFakePlatformWorld, type: string) {
    await sleep(QUIET_PERIOD_MS);
    const received = this.fakePlatform.receivedEvents().filter((event) => event.type === type);
    strictEqual(received.length, 0, `The platform received ${type}: ${JSON.stringify(received)}`);
  });

  Then("SpiceDB has the relationship {string}", async function (this: IFakePlatformWorld, text: string) {
    const relationship = parseRelationship(interpolate(text, this.values));
    if (!relationship.isOk) throw new Error(relationship.error.detail);
    const exists = await relationshipExists(this, relationship.value);
    if (!exists.isOk) throw new Error(exists.error.detail);
    ok(exists.value, `SpiceDB has no relationship ${text}.`);
  });

  Then("SpiceDB has no relationship {string}", async function (this: IFakePlatformWorld, text: string) {
    const relationship = parseRelationship(interpolate(text, this.values));
    if (!relationship.isOk) throw new Error(relationship.error.detail);
    const exists = await relationshipExists(this, relationship.value);
    if (!exists.isOk) throw new Error(exists.error.detail);
    ok(!exists.value, `SpiceDB has the relationship ${text}.`);
  });
}
