/**
 * @file `Then` steps on the platform's deliveries to a product's webhook
 * subscriber, as the stub product received them: event type and body,
 * Standard Webhooks signature with the subscriber's secret, retries with
 * the same `webhook-id`, and deliveries that must not come.
 */
import { interpolate, readJsonPointer, waitUntil } from "@funduslabs/testing";
import { verifyWebhookSignature } from "@funduslabs/events-server";
import { ok, strictEqual } from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
import { Then } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { productDeliveriesOf } from "../../support/registry/productDeliveriesOf.ts";
import { productWebhookSecretOf } from "../../support/registry/productWebhookSecretOf.ts";
import { requireTenant } from "../../support/requireTenant.ts";

/** How long a delivery may take to arrive, retries included. */
const DELIVERY_TIMEOUT_MS = 10_000;

/** How long the stub product is watched for a delivery that must not come. */
const ABSENCE_WAIT_MS = 1_500;

/** Waits for a signed delivery of an event type whose value at a pointer is the expected one. */
async function receiveSignedDelivery(
  world: PlatformWorld,
  input: {
    readonly product: string;
    readonly eventType: string;
    readonly pointer: string;
    readonly expected: string;
    readonly timeoutMs: number;
  },
): Promise<void> {
  const { product, eventType, pointer } = input;
  const wanted = interpolate(input.expected, world.values);
  const secret = productWebhookSecretOf(product);
  world.lastProductRequest = await waitUntil(
    () =>
      productDeliveriesOf(world, { product, eventType }).find((delivery) => {
        const value = readJsonPointer(JSON.parse(delivery.body), pointer);
        return (
          (typeof value === "string" ? value : JSON.stringify(value)) === wanted &&
          verifyWebhookSignature({ secret, headers: delivery.headers, body: delivery.body })
        );
      }),
    {
      timeoutMs: input.timeoutMs,
      description: `a signed delivery of ${eventType} with ${pointer} ${wanted} to ${product}`,
    },
  );
}

Then(
  "the product {string} receives a signed delivery of {string} whose {string} is {string}",
  async function (
    this: PlatformWorld,
    product: string,
    eventType: string,
    pointer: string,
    expected: string,
  ) {
    await receiveSignedDelivery(this, {
      product,
      eventType,
      pointer,
      expected,
      timeoutMs: DELIVERY_TIMEOUT_MS,
    });
  },
);

// For events that queue behind those of every tenant the run created so far, such as the ones a start
// without operators emits when it enables the installed products for all of them.
Then(
  "the product {string} receives a signed delivery of {string} whose {string} is {string} within {int} seconds",
  { timeout: 200_000 },
  async function (
    this: PlatformWorld,
    product: string,
    eventType: string,
    pointer: string,
    expected: string,
    seconds: number,
  ) {
    await receiveSignedDelivery(this, { product, eventType, pointer, expected, timeoutMs: seconds * 1_000 });
  },
);

Then(
  "the product {string} receives {int} deliveries of {string} with the same webhook-id",
  async function (this: PlatformWorld, product: string, count: number, eventType: string) {
    const deliveries = await waitUntil(
      () => {
        const received = productDeliveriesOf(this, { product, eventType });
        return received.length >= count ? received : undefined;
      },
      { timeoutMs: DELIVERY_TIMEOUT_MS, description: `${count} deliveries of ${eventType} to ${product}` },
    );
    const ids = new Set(deliveries.map((delivery) => delivery.headers["webhook-id"]));
    strictEqual(ids.size, 1, `The deliveries have different webhook-ids: ${[...ids].join(", ")}`);
  },
);

Then(
  "the product {string} receives exactly {int} deliveries of {string}",
  async function (this: PlatformWorld, product: string, count: number, eventType: string) {
    await sleep(ABSENCE_WAIT_MS);
    strictEqual(productDeliveriesOf(this, { product, eventType }).length, count);
  },
);

Then(
  "the product {string} receives no delivery of {string} for tenant {string}",
  async function (this: PlatformWorld, product: string, eventType: string, tenant: string) {
    const tenantIds = [requireTenant(this, tenant).id];
    await sleep(ABSENCE_WAIT_MS);
    strictEqual(
      productDeliveriesOf(this, { product, eventType, tenantIds }).length,
      0,
      `A delivery of ${eventType} for ${tenant} reached ${product}.`,
    );
  },
);

Then(
  "the product delivery value {string} is {string}",
  function (this: PlatformWorld, pointer: string, expected: string) {
    ok(this.lastProductRequest, "No product delivery was received yet.");
    const value = readJsonPointer(JSON.parse(this.lastProductRequest.body), pointer);
    strictEqual(
      typeof value === "string" ? value : JSON.stringify(value),
      interpolate(expected, this.values),
    );
  },
);

Then("the product delivery header {string} is the event id", function (this: PlatformWorld, name: string) {
  ok(this.lastProductRequest, "No product delivery was received yet.");
  const event = JSON.parse(this.lastProductRequest.body) as { readonly id?: unknown };
  strictEqual(this.lastProductRequest.headers[name.toLowerCase()], event.id);
});
