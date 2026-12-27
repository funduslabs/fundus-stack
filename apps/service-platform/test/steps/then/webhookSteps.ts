/**
 * @file `Then` steps on the webhook receiver: deliveries of the scenario by
 * event type, their body and their Standard Webhooks signature.
 */
import { interpolate, readJsonPointer, waitUntil } from "@fundusstack/testing-sdk/steps";
import { verifyWebhookSignature } from "@fundusstack/server-sdk/webhooks";
import { ok, strictEqual } from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
import { Then } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { scenarioDeliveriesOf } from "../../support/webhooks/scenarioDeliveriesOf.ts";
import { webhookReceiverPathOf } from "../../support/webhooks/webhookReceiverPathOf.ts";

/** How long a delivery may take to arrive. */
const DELIVERY_TIMEOUT_MS = 10_000;

/** How long the receiver is watched for a delivery that must not come. */
const ABSENCE_WAIT_MS = 1_500;

Then(
  "the webhook receiver receives a delivery of {string}",
  async function (this: PlatformWorld, eventType: string) {
    this.lastDelivery = await waitUntil(() => scenarioDeliveriesOf(this, eventType).at(-1), {
      timeoutMs: DELIVERY_TIMEOUT_MS,
      description: `a webhook delivery of ${eventType}`,
    });
  },
);

Then(
  "the webhook receiver receives a delivery of {string} whose {string} is {string}",
  async function (this: PlatformWorld, eventType: string, pointer: string, expected: string) {
    const wanted = interpolate(expected, this.values);
    this.lastDelivery = await waitUntil(
      () =>
        scenarioDeliveriesOf(this, eventType).find((delivery) => {
          const value = readJsonPointer(JSON.parse(delivery.body), pointer);
          return (typeof value === "string" ? value : JSON.stringify(value)) === wanted;
        }),
      {
        timeoutMs: DELIVERY_TIMEOUT_MS,
        description: `a webhook delivery of ${eventType} with ${pointer} ${wanted}`,
      },
    );
  },
);

Then(
  "the webhook receiver receives {int} deliveries of {string} with the same webhook-id",
  async function (this: PlatformWorld, count: number, eventType: string) {
    const deliveries = await waitUntil(
      () => {
        const received = scenarioDeliveriesOf(this, eventType);
        return received.length >= count ? received : undefined;
      },
      { timeoutMs: DELIVERY_TIMEOUT_MS, description: `${count} webhook deliveries of ${eventType}` },
    );
    const ids = new Set(deliveries.map((delivery) => delivery.headers["webhook-id"]));
    strictEqual(ids.size, 1, `The deliveries have different webhook-ids: ${[...ids].join(", ")}`);
    const last = deliveries.at(-1);
    if (last !== undefined) this.lastDelivery = last;
  },
);

Then(
  "the webhook receiver receives no delivery of {string}",
  async function (this: PlatformWorld, eventType: string) {
    await sleep(ABSENCE_WAIT_MS);
    strictEqual(scenarioDeliveriesOf(this, eventType).length, 0, `A delivery of ${eventType} arrived.`);
  },
);

Then(
  "the webhook receiver receives no delivery of {string} whose {string} is {string}",
  async function (this: PlatformWorld, eventType: string, pointer: string, expected: string) {
    const wanted = interpolate(expected, this.values);
    await sleep(ABSENCE_WAIT_MS);
    const matching = scenarioDeliveriesOf(this, eventType).filter((delivery) => {
      const value = readJsonPointer(JSON.parse(delivery.body), pointer);
      return (typeof value === "string" ? value : JSON.stringify(value)) === wanted;
    });
    strictEqual(matching.length, 0, `A delivery of ${eventType} with ${pointer} ${wanted} arrived.`);
  },
);

Then(
  "I remember the delivery value {string} as {string}",
  function (this: PlatformWorld, pointer: string, name: string) {
    ok(this.lastDelivery, "No webhook delivery was received yet.");
    const value = readJsonPointer(JSON.parse(this.lastDelivery.body), pointer);
    ok(typeof value === "string", `The delivery has no text at ${pointer}.`);
    this.values.set(name, value);
  },
);

Then(
  "the delivery value {string} is {string}",
  function (this: PlatformWorld, pointer: string, expected: string) {
    ok(this.lastDelivery, "No webhook delivery was received yet.");
    const value = readJsonPointer(JSON.parse(this.lastDelivery.body), pointer);
    strictEqual(
      typeof value === "string" ? value : JSON.stringify(value),
      interpolate(expected, this.values),
    );
  },
);

Then("the delivery has no header {string}", function (this: PlatformWorld, name: string) {
  ok(this.lastDelivery, "No webhook delivery was received yet.");
  strictEqual(
    this.lastDelivery.headers[name.toLowerCase()],
    undefined,
    `The delivery has the header ${name}.`,
  );
});

Then("the delivery has no value {string}", function (this: PlatformWorld, pointer: string) {
  ok(this.lastDelivery, "No webhook delivery was received yet.");
  strictEqual(readJsonPointer(JSON.parse(this.lastDelivery.body), pointer), undefined);
});

Then(
  "the delivery object {string} has only the members {string}",
  function (this: PlatformWorld, pointer: string, members: string) {
    ok(this.lastDelivery, "No webhook delivery was received yet.");
    const value = readJsonPointer(JSON.parse(this.lastDelivery.body), pointer);
    ok(typeof value === "object" && value !== null, `${pointer} is no object.`);
    strictEqual(Object.keys(value).toSorted().join(","), members);
  },
);

Then("the delivery is signed with the secret {string}", function (this: PlatformWorld, secret: string) {
  ok(this.lastDelivery, "No webhook delivery was received yet.");
  ok(
    verifyWebhookSignature({
      secret: interpolate(secret, this.values),
      headers: this.lastDelivery.headers,
      body: this.lastDelivery.body,
    }),
    "The webhook signature does not verify.",
  );
});

Then("the delivery is not signed with the secret {string}", function (this: PlatformWorld, secret: string) {
  ok(this.lastDelivery, "No webhook delivery was received yet.");
  ok(
    !verifyWebhookSignature({
      secret: interpolate(secret, this.values),
      headers: this.lastDelivery.headers,
      body: this.lastDelivery.body,
    }),
    "The webhook delivery is signed with this secret.",
  );
});

Then(
  "the webhook receiver receives a delivery of {string} at {string}",
  async function (this: PlatformWorld, eventType: string, path: string) {
    const wanted = `${webhookReceiverPathOf(this.scenarioId)}${path}`;
    this.lastDelivery = await waitUntil(
      () => scenarioDeliveriesOf(this, eventType).findLast((delivery) => delivery.path === wanted),
      { timeoutMs: DELIVERY_TIMEOUT_MS, description: `a webhook delivery of ${eventType} at ${path}` },
    );
  },
);
