import { z } from "zod";

/**
 * Header parameters of `deleteWebhookSubscription` (DELETE /webhook/subscriptions/{id}).
 */
export const deleteWebhookSubscriptionHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource.
   */
  "if-match": z.string(),
});
