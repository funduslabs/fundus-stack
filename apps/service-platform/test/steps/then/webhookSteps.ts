/**
 * @file `Then` steps on the webhook receiver: deliveries by event type and
 * their Standard Webhooks signature.
 */
import { ok } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import { interpolate } from "../../support/http/interpolate.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { waitUntil } from "../../support/waitUntil.ts";
import { verifyWebhookSignature } from "../../stubs/verifyWebhookSignature.ts";

Then(
  "the webhook receiver receives a delivery of {string}",
  async function (this: PlatformWorld, eventType: string) {
    this.lastDelivery = await waitUntil(
      () =>
        this.environment.webhookReceiver
          .deliveries()
          .find((delivery) => (JSON.parse(delivery.body) as { readonly type?: unknown }).type === eventType),
      { timeoutMs: 10_000, description: `a webhook delivery of ${eventType}` },
    );
  },
);

Then("the delivery is signed with the secret {string}", function (this: PlatformWorld, secret: string) {
  ok(this.lastDelivery, "No webhook delivery was received yet.");
  ok(
    verifyWebhookSignature({ secret: interpolate(secret, this.values), delivery: this.lastDelivery }),
    "The webhook signature does not verify.",
  );
});
