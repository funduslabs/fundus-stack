/**
 * @file `Given` steps for webhooks: subscriptions of the scenario's URLs
 * at the webhook receiver, created through the API, and the status the
 * receiver answers with, in general or at one path below the scenario's,
 * answers it holds at such a path, and failing deliveries to an internal
 * subscriber.
 */
import { interpolate } from "@fundusstack/testing-sdk/steps";
import { Given } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requirePrincipal } from "../../support/requirePrincipal.ts";
import { requireTenant } from "../../support/requireTenant.ts";
import { internalSubscriberPathOf } from "../../support/webhooks/internalSubscriberPathOf.ts";
import { subscribeThroughApi } from "../../support/webhooks/subscribeThroughApi.ts";
import { webhookReceiverPathOf } from "../../support/webhooks/webhookReceiverPathOf.ts";
import { webhookReceiverUrlOf } from "../../support/webhooks/webhookReceiverUrlOf.ts";

Given(
  "{string} subscribed the webhook receiver of tenant {string} to {string}",
  async function (this: PlatformWorld, alias: string, tenant: string, eventTypes: string) {
    const subscription = await subscribeThroughApi({
      environment: this.environment,
      client: requirePrincipal(this, alias).client,
      tenant: requireTenant(this, tenant),
      url: webhookReceiverUrlOf(this.environment, this.scenarioId),
      eventTypes: eventTypes.split(",").map((eventType) => eventType.trim()),
    });
    this.values.set("webhookSubscription", subscription.id);
    this.values.set("webhookSecret", subscription.secret);
  },
);

Given("the webhook receiver answers {int}", async function (this: PlatformWorld, status: number) {
  await this.environment.webhookReceiver.respondWith(webhookReceiverPathOf(this.scenarioId), status);
});

Given(
  "{string} subscribed {string} of tenant {string} to {string} as {string}",
  async function (
    this: PlatformWorld,
    alias: string,
    url: string,
    tenant: string,
    eventTypes: string,
    name: string,
  ) {
    const subscription = await subscribeThroughApi({
      environment: this.environment,
      client: requirePrincipal(this, alias).client,
      tenant: requireTenant(this, tenant),
      url: interpolate(url, this.values),
      eventTypes: eventTypes.split(",").map((eventType) => eventType.trim()),
    });
    this.values.set(name, subscription.id);
    this.values.set(`${name}.secret`, subscription.secret);
  },
);

Given(
  "the webhook receiver answers {int} at {string}",
  async function (this: PlatformWorld, status: number, path: string) {
    await this.environment.webhookReceiver.respondAt(
      `${webhookReceiverPathOf(this.scenarioId)}${path}`,
      status,
    );
  },
);

Given(
  "the webhook receiver holds its answers at {string}",
  async function (this: PlatformWorld, path: string) {
    await this.environment.webhookReceiver.holdAt(`${webhookReceiverPathOf(this.scenarioId)}${path}`);
  },
);

Given(
  "the webhook receiver answers the held requests at {string} with {int}",
  async function (this: PlatformWorld, path: string, status: number) {
    await this.environment.webhookReceiver.answerHeld(
      `${webhookReceiverPathOf(this.scenarioId)}${path}`,
      status,
    );
  },
);

Given(
  "the internal subscriber {string} fails the next platform event delivery",
  async function (this: PlatformWorld, subscriber: string) {
    await this.environment.stubProduct.failNext(internalSubscriberPathOf(subscriber), 1);
  },
);

Given(
  "the internal subscriber {string} fails the next {int} platform event deliveries",
  async function (this: PlatformWorld, subscriber: string, count: number) {
    await this.environment.stubProduct.failNext(internalSubscriberPathOf(subscriber), count);
  },
);
