import type { z } from "zod";
import type { webhookSubscriptionsCreateDocumentSchema } from "../../../generated/schemas/webhookSubscriptionsCreateDocumentSchema.ts";

/**
 * The attributes of `POST /webhook/subscriptions`.
 */
export type CreateWebhookSubscriptionInput = z.output<
  typeof webhookSubscriptionsCreateDocumentSchema
>["data"]["attributes"];
