import type { webhooksProductDelivery } from "../tables/webhooksProductDelivery.ts";

/**
 * A delivery to a product's webhook subscriber, as stored.
 */
export type ProductDelivery = typeof webhooksProductDelivery.$inferSelect;
