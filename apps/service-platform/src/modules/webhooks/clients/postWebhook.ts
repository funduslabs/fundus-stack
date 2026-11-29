import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import type { WebhookRequest } from "../interfaces/WebhookRequest.ts";

/**
 * Posts one delivery to a subscriber's endpoint and returns the HTTP
 * status of the answer. Redirects are not followed; the endpoint has
 * `durations.webhookTimeout` to answer. Fails when there is no answer.
 */
export async function postWebhook(context: ApplicationContext, input: WebhookRequest): Promise<number> {
  const response = await fetch(input.url, {
    method: "POST",
    headers: input.headers,
    body: input.body,
    redirect: "manual",
    signal: AbortSignal.timeout(context.config.durations.webhookTimeout),
  });
  await response.body?.cancel();
  return response.status;
}
