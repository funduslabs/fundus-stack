import { ok, strictEqual } from "node:assert/strict";
import { Then, When } from "@cucumber/cucumber";
import type { ExchangeWorld } from "../../interfaces/ExchangeWorld.ts";
import { contractStateOf } from "../contractStateOf.ts";
import type { ContractStepsInput } from "../interfaces/ContractStepsInput.ts";
import { requireOption } from "../requireOption.ts";
import type { WebhookDeliveryInput } from "../webhooks/interfaces/WebhookDeliveryInput.ts";
import { postWebhookDelivery } from "../webhooks/postWebhookDelivery.ts";

/** Wordings of the signature in the steps. */
const SIGNATURES: Readonly<Record<string, WebhookDeliveryInput["signature"]>> = {
  "without a signature": "none",
  "signed with another secret": "other_secret",
  "signed ten minutes ago": "stale",
};

/**
 * Registers the steps of the webhook feature (ADR G-0011 §8.3): the
 * service's endpoint for Standard Webhooks refuses deliveries that are
 * unsigned, signed with another secret or too old, and a delivery it
 * receives again with the same `webhook-id` is accepted and not processed
 * twice.
 */
export function defineWebhookSteps(options: ContractStepsInput): void {
  When(
    "a webhook delivery {string} is posted to the service",
    async function (this: ExchangeWorld, wording: string) {
      const signature = SIGNATURES[wording];
      ok(signature, `Unknown signature "${wording}"; use one of: ${Object.keys(SIGNATURES).join(", ")}`);
      const event = requireOption(options.webhookEndpoint, "webhookEndpoint")(this).event();
      const exchange = await postWebhookDelivery({
        world: this,
        options,
        id: event.id,
        body: JSON.stringify(event),
        signature,
      });
      contractStateOf(this).sweep = [exchange];
    },
  );

  When("a signed webhook delivery is posted to the service twice", async function (this: ExchangeWorld) {
    const event = requireOption(options.webhookEndpoint, "webhookEndpoint")(this).event();
    const delivery = {
      world: this,
      options,
      id: event.id,
      body: JSON.stringify(event),
      signature: "valid",
    } as const;
    contractStateOf(this).sweep = [await postWebhookDelivery(delivery), await postWebhookDelivery(delivery)];
  });

  Then("the service accepted every delivery", function (this: ExchangeWorld) {
    const { sweep } = contractStateOf(this);
    ok(sweep.length > 0, "No delivery was posted; a When step must come first.");
    for (const { response } of sweep) {
      ok(response.status >= 200 && response.status < 300, `A delivery was answered ${response.status}.`);
    }
  });

  Then("the service processed the delivery once", async function (this: ExchangeWorld) {
    const [first] = contractStateOf(this).sweep;
    ok(first, "No delivery was posted; a When step must come first.");
    const id = first.request.headers["webhook-id"] ?? "";
    const count = await requireOption(options.webhookEndpoint, "webhookEndpoint")(this).processedCount(id);
    strictEqual(count, 1, `The delivery ${id} was processed ${count} times.`);
  });
}
