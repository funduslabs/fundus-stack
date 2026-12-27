import { ok, strictEqual } from "node:assert/strict";
import { Then, When } from "@cucumber/cucumber";
import { type IError, type IResult, ok as okResult } from "@fundusstack/platform-sdk/core";
import type { IExchangeWorld } from "../interfaces/IExchangeWorld.ts";
import { contractStateOf } from "./contractStateOf.ts";
import { writeContractState } from "./writeContractState.ts";
import type { IContractSteps } from "../interfaces/IContractSteps.ts";
import { requireOption } from "./requireOption.ts";
import type { IPostWebhookDeliveryArgs } from "../interfaces/IPostWebhookDeliveryArgs.ts";
import { postWebhookDelivery } from "./postWebhookDelivery.ts";

/** Wordings of the signature in the steps. */
const SIGNATURES: Readonly<Record<string, IPostWebhookDeliveryArgs["signature"]>> = {
  "without a signature": "none",
  "signed with another secret": "other_secret",
  "signed ten minutes ago": "stale",
} as const;

/**
 * Registers the steps of the webhook feature: the
 * service's endpoint for Standard Webhooks refuses deliveries that are
 * unsigned, signed with another secret or too old without processing
 * them, and a delivery it receives again with the same `webhook-id`
 * (signed anew) is accepted and not processed twice.
 *
 * @param options - The service's settings; `webhookEndpoint` names the endpoint and how to see what it processed.
 */
export function defineWebhookSteps(options: IContractSteps): void {
  When(
    "a webhook delivery {string} is posted to the service",
    async function (this: IExchangeWorld, wording: string) {
      const signature = SIGNATURES[wording];
      ok(signature, `Unknown signature "${wording}"; use one of: ${Object.keys(SIGNATURES).join(", ")}`);
      const posted = await postDelivery(this, options, signature);
      if (!posted.isOk) throw new Error(posted.error.detail);
    },
  );

  When("a signed webhook delivery is posted to the service twice", async function (this: IExchangeWorld) {
    const posted = await postDeliveryTwice(this, options);
    if (!posted.isOk) throw new Error(posted.error.detail);
  });

  Then("the service accepted every delivery", function (this: IExchangeWorld) {
    const { sweep } = contractStateOf(this);
    ok(sweep.length > 0, "No delivery was posted; a When step must come first.");
    for (const { response } of sweep) {
      ok(response.status >= 200 && response.status < 300, `A delivery was answered ${response.status}.`);
    }
  });

  Then(
    "the service processed the delivery {int} time(s)",
    async function (this: IExchangeWorld, expected: number) {
      const [first] = contractStateOf(this).sweep;
      ok(first, "No delivery was posted; a When step must come first.");
      const id = first.request.headers["webhook-id"] ?? "";
      const endpoint = requireOption(options.webhookEndpoint, "webhookEndpoint");
      if (!endpoint.isOk) throw new Error(endpoint.error.detail);
      const count = await endpoint.value(this).processedCount(id);
      strictEqual(count, expected, `The delivery ${id} was processed ${count} times.`);
    },
  );
}

/** Posts the endpoint's event once with `signature` and keeps the exchange as the sweep. */
async function postDelivery(
  world: IExchangeWorld,
  options: IContractSteps,
  signature: IPostWebhookDeliveryArgs["signature"],
): Promise<IResult<void, IError<"invalid_config" | "not_found">>> {
  const endpoint = requireOption(options.webhookEndpoint, "webhookEndpoint");
  if (!endpoint.isOk) return endpoint;
  const event = endpoint.value(world).event();
  const exchange = await postWebhookDelivery({
    world,
    options,
    id: event.id,
    body: JSON.stringify(event),
    signature,
  });
  if (!exchange.isOk) return exchange;
  writeContractState(world, { sweep: [exchange.value] });
  return okResult(undefined);
}

/** Posts the endpoint's event with a valid signature twice, signed anew, and keeps both exchanges as the sweep. */
async function postDeliveryTwice(
  world: IExchangeWorld,
  options: IContractSteps,
): Promise<IResult<void, IError<"invalid_config" | "not_found">>> {
  const endpoint = requireOption(options.webhookEndpoint, "webhookEndpoint");
  if (!endpoint.isOk) return endpoint;
  const event = endpoint.value(world).event();
  const delivery = {
    world,
    options,
    id: event.id,
    body: JSON.stringify(event),
    signature: "valid",
  } as const;
  const now = Math.floor(Date.now() / 1000);
  // The retry is signed anew, as a sender signs every attempt: only webhook-id stays the same.
  const first = await postWebhookDelivery({ ...delivery, timestamp: now - 1 });
  if (!first.isOk) return first;
  const retry = await postWebhookDelivery({ ...delivery, timestamp: now });
  if (!retry.isOk) return retry;
  writeContractState(world, { sweep: [first.value, retry.value] });
  return okResult(undefined);
}
