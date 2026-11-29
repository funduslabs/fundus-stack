/**
 * @file `Given` steps for webhooks: a subscription of the scenario's URL
 * at the webhook receiver, created through the API, and the status the
 * receiver answers with.
 */
import { Given } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requirePrincipal } from "../../support/requirePrincipal.ts";
import { requireTenant } from "../../support/requireTenant.ts";
import { subscribeThroughApi } from "../../support/webhooks/subscribeThroughApi.ts";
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

Given("the webhook receiver answers {int}", function (this: PlatformWorld, status: number) {
  this.environment.webhookReceiver.respondWith(status);
});
