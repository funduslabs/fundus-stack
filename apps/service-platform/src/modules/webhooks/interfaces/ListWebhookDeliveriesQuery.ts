import type { z } from "zod";
import type { listWebhookDeliveriesQuerySchema } from "../schemas/listWebhookDeliveriesQuerySchema.ts";

/**
 * The validated query parameters of `listWebhookDeliveries`.
 */
export type ListWebhookDeliveriesQuery = z.output<typeof listWebhookDeliveriesQuerySchema>;
