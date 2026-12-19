import type { InferSelectModel } from "drizzle-orm";
import type { webhooksSubscription } from "../tables/webhooksSubscription.ts";

/**
 * A webhook subscription, as stored (the secret encrypted).
 */
export interface IWebhookSubscription extends InferSelectModel<typeof webhooksSubscription> {}
