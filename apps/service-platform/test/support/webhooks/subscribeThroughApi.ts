import { callAsClient } from "../http/callAsClient.ts";
import type { CreatedSubscription } from "../interfaces/CreatedSubscription.ts";
import type { WebhookSubscriptionInput } from "../interfaces/WebhookSubscriptionInput.ts";

/**
 * Creates a webhook subscription through `POST /webhook-subscriptions`.
 */
export async function subscribeThroughApi(input: WebhookSubscriptionInput): Promise<CreatedSubscription> {
  const created = (await callAsClient({
    environment: input.environment,
    client: input.client,
    method: "POST",
    host: input.tenant.host,
    path: "/api/platform/v1/webhook-subscriptions",
    body: {
      data: { type: "webhook-subscriptions", attributes: { url: input.url, eventTypes: input.eventTypes } },
    },
    expectedStatus: 201,
  })) as { readonly data: { readonly id: string }; readonly meta: { readonly credential: string } };
  return { id: created.data.id, secret: created.meta.credential };
}
