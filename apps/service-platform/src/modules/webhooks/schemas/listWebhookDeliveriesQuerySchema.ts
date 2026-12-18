import { z } from "zod";

/**
 * Query parameters of `listWebhookDeliveries` (GET /webhook-deliveries).
 */
export const listWebhookDeliveriesQuerySchema = z.object({
  /**
   * @default 50
   */
  "page[size]": z.coerce.number().int().min(1).max(200).default(50),
  /**
   * Cursor from `links.next`.
   */
  "page[after]": z.string().optional(),
  /**
   * Cursor from `links.prev`.
   */
  "page[before]": z.string().optional(),
  /**
   * Comma-separated values match any.
   */
  "filter[subscription]": z.string().optional(),
  /**
   * Comma-separated values match any.
   */
  "filter[status]": z.string().optional(),
  /**
   * Comma-separated values match any.
   */
  "filter[eventType]": z.string().optional(),
  /**
   * Comma-separated, `-` for descending. Fields: `createdAt`.
   */
  sort: z.string().optional(),
  /**
   * Relationships: `subscription`.
   */
  include: z.string().optional(),
  "fields[webhook-deliveries]": z.string().optional(),
});
