import { z } from "zod";
import { timestampSchema } from "../../../shared/schemas/timestampSchema.ts";

/**
 * The OpenAPI component `WebhookSubscriptionsAttributes`.
 */
export const webhookSubscriptionsAttributesSchema = z.object({
  url: z.url().optional(),
  description: z.string().max(500).optional(),
  eventTypes: z.array(z.string()).min(1).optional(),
  status: z.enum(["active", "disabled"]).optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  disabledReason: z.union([z.literal("manual"), z.literal("consecutive_failures"), z.null()]).optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  createdAt: timestampSchema.optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  updatedAt: timestampSchema.optional(),
});
