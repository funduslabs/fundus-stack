import { createResourceResult, type OperationResult } from "@fundusstack/server";
import { toWebhookSubscriptionResource } from "../mappers/toWebhookSubscriptionResource.ts";
import { rotateWebhookSecret } from "../services/rotateWebhookSecret.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { RotateWebhookSecretRequest } from "../interfaces/RotateWebhookSecretRequest.ts";

/**
 * `POST /webhook/subscriptions/{id}/rotate-secret`: a new signing secret,
 * returned once in `meta.secret`.
 */
export async function rotateWebhookSecretHandler(
  context: RequestContext,
  input: RotateWebhookSecretRequest,
): Promise<OperationResult> {
  const rotated = await rotateWebhookSecret(context, { subscriptionId: input.path.id });
  return createResourceResult({
    status: 200,
    resource: toWebhookSubscriptionResource(context, rotated.subscription),
    meta: { secret: rotated.secret },
  });
}
