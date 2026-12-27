/**
 * @file `Then` steps on the platform's deliveries to an internal webhook
 * subscriber, as the stub product received them: event type and body,
 * Standard Webhooks signature with the subscriber's secret, retries with
 * the same `webhook-id`, and deliveries that must not come.
 */
import { interpolate, readJsonPointer, waitUntil } from "@fundusstack/testing-sdk/steps";
import { verifyWebhookSignature } from "@fundusstack/server-sdk/webhooks";
import { ok, strictEqual } from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
import { Then } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { subscriberDeliveriesOf } from "../../support/webhooks/subscriberDeliveriesOf.ts";
import { internalSubscriberSecretOf } from "../../support/webhooks/internalSubscriberSecretOf.ts";
import { requireTenant } from "../../support/requireTenant.ts";

/** How long a delivery may take to arrive, retries included. */
const DELIVERY_TIMEOUT_MS = 10_000;

/** How long the stub product is watched for a delivery that must not come. */
const ABSENCE_WAIT_MS = 1_500;

/** Waits for a signed delivery of an event type whose value at a pointer is the expected one. */
async function receiveSignedDelivery(
  world: PlatformWorld,
  input: {
    readonly subscriber: string;
    readonly eventType: string;
    readonly pointer: string;
    readonly expected: string;
    readonly timeoutMs: number;
  },
): Promise<void> {
  const { subscriber, eventType, pointer } = input;
  const wanted = interpolate(input.expected, world.values);
  const secret = internalSubscriberSecretOf(subscriber);
  world.lastProductRequest = await waitUntil(
    () =>
      subscriberDeliveriesOf(world, { subscriber, eventType }).find((delivery) => {
        const value = readJsonPointer(JSON.parse(delivery.body), pointer);
        return (
          (typeof value === "string" ? value : JSON.stringify(value)) === wanted &&
          verifyWebhookSignature({ secret, headers: delivery.headers, body: delivery.body })
        );
      }),
    {
      timeoutMs: input.timeoutMs,
      description: `a signed delivery of ${eventType} with ${pointer} ${wanted} to ${subscriber}`,
    },
  );
}

Then(
  "the internal subscriber {string} receives a signed delivery of {string} whose {string} is {string}",
  async function (
    this: PlatformWorld,
    subscriber: string,
    eventType: string,
    pointer: string,
    expected: string,
  ) {
    await receiveSignedDelivery(this, {
      subscriber,
      eventType,
      pointer,
      expected,
      timeoutMs: DELIVERY_TIMEOUT_MS,
    });
  },
);

Then(
  "the internal subscriber {string} receives {int} deliveries of {string} with the same webhook-id",
  async function (this: PlatformWorld, subscriber: string, count: number, eventType: string) {
    const deliveries = await waitUntil(
      () => {
        const received = subscriberDeliveriesOf(this, { subscriber, eventType });
        return received.length >= count ? received : undefined;
      },
      { timeoutMs: DELIVERY_TIMEOUT_MS, description: `${count} deliveries of ${eventType} to ${subscriber}` },
    );
    const ids = new Set(deliveries.map((delivery) => delivery.headers["webhook-id"]));
    strictEqual(ids.size, 1, `The deliveries have different webhook-ids: ${[...ids].join(", ")}`);
  },
);

Then(
  "the internal subscriber {string} receives exactly {int} deliveries of {string}",
  async function (this: PlatformWorld, subscriber: string, count: number, eventType: string) {
    await sleep(ABSENCE_WAIT_MS);
    strictEqual(subscriberDeliveriesOf(this, { subscriber, eventType }).length, count);
  },
);

Then(
  "the internal subscriber {string} receives no delivery of {string} for tenant {string}",
  async function (this: PlatformWorld, subscriber: string, eventType: string, tenant: string) {
    const tenantIds = [requireTenant(this, tenant).id];
    await sleep(ABSENCE_WAIT_MS);
    strictEqual(
      subscriberDeliveriesOf(this, { subscriber, eventType, tenantIds }).length,
      0,
      `A delivery of ${eventType} for ${tenant} reached ${subscriber}.`,
    );
  },
);

Then(
  "the internal subscriber delivery value {string} is {string}",
  function (this: PlatformWorld, pointer: string, expected: string) {
    ok(this.lastProductRequest, "No internal subscriber delivery was received yet.");
    const value = readJsonPointer(JSON.parse(this.lastProductRequest.body), pointer);
    strictEqual(
      typeof value === "string" ? value : JSON.stringify(value),
      interpolate(expected, this.values),
    );
  },
);

Then(
  "the internal subscriber delivery value {string} is in the trace {string}",
  function (this: PlatformWorld, pointer: string, trace: string) {
    ok(this.lastProductRequest, "No internal subscriber delivery was received yet.");
    const value = readJsonPointer(JSON.parse(this.lastProductRequest.body), pointer);
    ok(typeof value === "string", `The delivery has no ${pointer}.`);
    strictEqual(value.split("-")[1], interpolate(trace, this.values));
  },
);

Then(
  "the internal subscriber delivery header {string} names the span {string} of the trace {string}",
  async function (this: PlatformWorld, name: string, spanName: string, trace: string) {
    ok(this.lastProductRequest, "No internal subscriber delivery was received yet.");
    const [, traceId, spanId] = (this.lastProductRequest.headers[name.toLowerCase()] ?? "").split("-");
    strictEqual(traceId, interpolate(trace, this.values));
    const span = await waitUntil(
      () =>
        this.environment.otlpCollector
          .spans()
          .find((candidate) => candidate.traceId === traceId && candidate.spanId === spanId),
      { timeoutMs: DELIVERY_TIMEOUT_MS, description: `the span ${spanId} of the trace ${traceId}` },
    );
    strictEqual(span.name, spanName);
  },
);

Then(
  "the internal subscriber delivery header {string} is the event id",
  function (this: PlatformWorld, name: string) {
    ok(this.lastProductRequest, "No internal subscriber delivery was received yet.");
    const event = JSON.parse(this.lastProductRequest.body) as { readonly id?: unknown };
    strictEqual(this.lastProductRequest.headers[name.toLowerCase()], event.id);
  },
);
