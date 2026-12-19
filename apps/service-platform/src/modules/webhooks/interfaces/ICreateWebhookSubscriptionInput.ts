import type { z } from "zod";
import type { webhookSubscriptionsCreateDocumentSchema } from "../schemas/webhookSubscriptionsCreateDocumentSchema.ts";

/**
 * The attributes of `POST /webhook-subscriptions`.
 */
export type ICreateWebhookSubscriptionInput = z.infer<
  typeof webhookSubscriptionsCreateDocumentSchema
>["data"]["attributes"];
