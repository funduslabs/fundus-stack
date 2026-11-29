import type { webhooksSubscription } from "../tables/webhooksSubscription.ts";

/**
 * A webhook subscription, as stored (the secret encrypted).
 */
export type WebhookSubscription = typeof webhooksSubscription.$inferSelect;
