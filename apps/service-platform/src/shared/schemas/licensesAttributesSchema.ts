import { z } from "zod";
import { timestampSchema } from "./timestampSchema.ts";

/**
 * The OpenAPI component `LicensesAttributes`.
 */
export const licensesAttributesSchema = z.object({
  /**
   * Plan id from the product's `plans`. Omitted on acquisition: the product's `defaultPlan`.
   */
  plan: z.string().optional(),
  /**
   * `trial`, `active` and `cancelled` (until `endsAt`) give access. `suspended` is set and lifted by operators only. `pending` is reserved for an acquisition waiting for an outside step (for example a later payment); v1 never produces it, but clients must accept it.
   */
  status: z.enum(["pending", "trial", "active", "cancelled", "expired", "suspended"]).optional(),
  /**
   * Who created the license.
   *
   * Read-only: set by the server, ignored in requests.
   */
  source: z.enum(["self_service", "operator"]).optional(),
  /**
   * End of the trial; the license expires then unless it was made `active`. Set or extended by operators only.
   */
  trialEndsAt: timestampSchema.nullable().optional(),
  /**
   * When access ends: set by cancelling a trial or by an operator for a fixed term. Null: open-ended. Written by operators only.
   */
  endsAt: timestampSchema.nullable().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  cancelledAt: timestampSchema.nullable().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  expiredAt: timestampSchema.nullable().optional(),
  /**
   * Set on expiry (`licensing.dataRetentionDays`). Afterwards `license.data_purge_due` is emitted and products may delete the organization's data.
   *
   * Read-only: set by the server, ignored in requests.
   */
  dataRetainedUntil: timestampSchema.nullable().optional(),
  /**
   * The plan's limits, or an operator's override (written by operators only). Plan limits, reported and not enforced by the platform. `seats` counts distinct users who hold the product's `<namespace>.use`; other keys are product-specific.
   */
  limits: z
    .object({
      /**
       * Null: no seat limit.
       */
      seats: z.int().min(0).nullable().optional(),
    })
    .catchall(z.union([z.int(), z.string(), z.boolean()]).nullable())
    .optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  usage: z
    .object({
      /**
       * Distinct active users who hold the product's `<namespace>.use`, directly, through a role or through a team.
       */
      seats: z.int().min(0).optional(),
    })
    .optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  createdAt: timestampSchema.optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  updatedAt: timestampSchema.optional(),
});
