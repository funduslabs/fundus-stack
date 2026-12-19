import type { webhooksDelivery } from "../tables/webhooksDelivery.ts";

/**
 * A webhook delivery, as stored.
 */
export type IWebhookDelivery = typeof webhooksDelivery.$inferSelect;
