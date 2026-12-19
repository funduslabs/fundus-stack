import type { webhooksSubscription } from "../tables/webhooksSubscription.ts";

/**
 * A webhook subscription, as stored (the secret encrypted).
 */
export type IWebhookSubscription = typeof webhooksSubscription.$inferSelect;
