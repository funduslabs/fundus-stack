import { z } from "zod";

/**
 * Header parameters of `updateWebhookSubscription` (PATCH /webhook-subscriptions/{id}).
 */
export const updateWebhookSubscriptionHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource.
   */
  "if-match": z.string(),
});
