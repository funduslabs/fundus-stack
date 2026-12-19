import type { z } from "zod";
import type { listWebhookSubscriptionsQuerySchema } from "../schemas/listWebhookSubscriptionsQuerySchema.ts";

/**
 * The validated query parameters of `listWebhookSubscriptions`.
 */
export type IListWebhookSubscriptionsQuery = z.infer<typeof listWebhookSubscriptionsQuerySchema>;
