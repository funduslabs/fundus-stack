/**
 * @file Steps of the service `notes` that uses the secret helpers of
 * `@fundusstack/platform-sdk` against the platform (`secretConsumerOf`):
 * saving and deleting objects that reference secrets, resolving them,
 * handling the events the webhook receiver got, and losing the platform.
 */
import { deepStrictEqual, ok as assert, strictEqual } from "node:assert/strict";
import { Given, Then, When } from "@cucumber/cucumber";
import { err, type IEventEnvelope, ok } from "@fundusstack/platform-sdk/core";
import { interpolate } from "@fundusstack/testing-sdk/steps";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requireTenant } from "../../support/requireTenant.ts";
import { secretConsumerOf } from "../../support/secrets/secretConsumerOf.ts";

/** How the last save of each scenario ended: `saved`, or the code of its error. */
const outcomes = new WeakMap<PlatformWorld, string>();

/** The items of a comma-separated list. */
function listOf(text: string): string[] {
  return text.split(",").map((item) => item.trim());
}

When(
  /^the service (saves|fails to save) "([^"]*)" of "([^"]*)" with "([^"]*)" and the references "([^"]*)"$/u,
  async function (
    this: PlatformWorld,
    how: "saves" | "fails to save",
    object: string,
    tenant: string,
    jwt: string,
    list: string,
  ) {
    const { binder, credentials, stored } = secretConsumerOf(this);
    const references = listOf(list);
    const saved = await binder.save({
      tenantId: requireTenant(this, tenant).id,
      object,
      references,
      user: credentials.exchange(interpolate(jwt, this.values)),
      save: async () => {
        if (how === "fails to save") return err({ code: "conflict" });
        stored.set(object, references);
        return ok(undefined);
      },
    });
    if (saved.isOk) deepStrictEqual(saved.value.settled, ok(undefined));
    outcomes.set(this, saved.isOk ? "saved" : saved.error.code);
  },
);

Then("the save succeeded", function (this: PlatformWorld) {
  strictEqual(outcomes.get(this), "saved");
});

Then("the save failed with {string}", function (this: PlatformWorld, code: string) {
  strictEqual(outcomes.get(this), code);
});

When(
  "the service deletes {string} of {string}",
  async function (this: PlatformWorld, object: string, tenant: string) {
    const { binder, stored } = secretConsumerOf(this);
    stored.delete(object);
    const settled = await binder.settle({ tenantId: requireTenant(this, tenant).id, object });
    deepStrictEqual(settled, ok(undefined));
  },
);

/** What the service gets for each reference: the value, or the code of the error. */
async function resolve(world: PlatformWorld, references: string, tenant: string): Promise<string[]> {
  const { secrets } = secretConsumerOf(world);
  const context = { tenantId: requireTenant(world, tenant).id };
  const answers = await Promise.all(listOf(references).map((item) => secrets.resolve(item, context)));
  return answers.map((answer) => (answer.isOk ? answer.value.value : answer.error.code));
}

Then(
  "the service resolves {string} of {string} to {string}",
  async function (this: PlatformWorld, references: string, tenant: string, values: string) {
    deepStrictEqual(await resolve(this, references, tenant), listOf(values));
  },
);

Then(
  "the service cannot resolve {string} of {string}: {string}",
  async function (this: PlatformWorld, reference: string, tenant: string, code: string) {
    deepStrictEqual(await resolve(this, reference, tenant), [code]);
  },
);

Then(
  "the service asked the platform for secrets {int} time(s)",
  function (this: PlatformWorld, count: number) {
    strictEqual(secretConsumerOf(this).resolutions, count);
  },
);

Then(
  "the service gets {string} of {string} without a version",
  async function (this: PlatformWorld, reference: string, tenant: string) {
    const context = { tenantId: requireTenant(this, tenant).id };
    const secret = await secretConsumerOf(this).secrets.resolve(reference, context);
    assert(secret.isOk, "The secret was not resolved.");
    strictEqual(secret.value.version, undefined);
  },
);

When("the service handles the delivery", function (this: PlatformWorld) {
  assert(this.lastDelivery, "No webhook delivery was received yet.");
  secretConsumerOf(this).secrets.handleEvent(JSON.parse(this.lastDelivery.body) as IEventEnvelope);
});

Given("the service keeps a secret for {int} second(s)", function (this: PlatformWorld, seconds: number) {
  secretConsumerOf(this).keepFor(seconds * 1_000);
});

Given(
  /^the platform is (out of reach of the service|in reach of the service again)$/u,
  function (this: PlatformWorld, state: string) {
    secretConsumerOf(this).isOnline = state === "in reach of the service again";
  },
);
