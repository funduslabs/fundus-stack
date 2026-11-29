import type { webhooksDelivery } from "../tables/webhooksDelivery.ts";

/**
 * A webhook delivery, as stored.
 */
export type WebhookDelivery = typeof webhooksDelivery.$inferSelect;
