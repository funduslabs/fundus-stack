import type { z } from "zod";
import type { listWebhookSubscriptionsQuerySchema } from "../schemas/listWebhookSubscriptionsQuerySchema.ts";

/**
 * The validated query parameters of `listWebhookSubscriptions`.
 */
export type ListWebhookSubscriptionsQuery = z.output<typeof listWebhookSubscriptionsQuerySchema>;
