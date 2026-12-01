import { z } from "zod";
import { timestampSchema } from "../../../shared/schemas/timestampSchema.ts";

/**
 * The OpenAPI component `WebhookDeliveriesAttributes`.
 */
export const webhookDeliveriesAttributesSchema = z.object({
  /**
   * Read-only: set by the server, ignored in requests.
   */
  eventId: z.string().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  eventType: z.string().optional(),
  /**
   * `pending` until the first attempt, `succeeded` after a `2xx`, `failed` while a retry is due at `nextAttemptAt`, `dead` when no attempt follows (attempts used up, or the subscription was disabled).
   *
   * Read-only: set by the server, ignored in requests.
   */
  status: z.enum(["pending", "succeeded", "failed", "dead"]).optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  attempts: z.int().min(0).optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  responseStatus: z.int().nullable().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  lastAttemptAt: timestampSchema.nullable().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  nextAttemptAt: timestampSchema.nullable().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  createdAt: timestampSchema.optional(),
});
