import type { InferSelectModel } from "drizzle-orm";
import type { webhooksDelivery } from "../tables/webhooksDelivery.ts";

/**
 * A webhook delivery, as stored.
 */
export interface IWebhookDelivery extends InferSelectModel<typeof webhooksDelivery> {}
