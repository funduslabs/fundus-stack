import type { z } from "zod";
import type { webhookSubscriptionsCreateDocumentSchema } from "../schemas/webhookSubscriptionsCreateDocumentSchema.ts";

/**
 * The attributes of `POST /webhook-subscriptions`.
 */
export type IWebhookSubscriptionAttributes =
  z.infer<typeof webhookSubscriptionsCreateDocumentSchema> extends {
    readonly data: { readonly attributes: infer TAttributes };
  }
    ? TAttributes
    : never;
