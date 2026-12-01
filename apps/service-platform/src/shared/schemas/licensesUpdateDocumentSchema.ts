import { z } from "zod";
import { idSchema } from "./idSchema.ts";
import { timestampSchema } from "./timestampSchema.ts";

/**
 * The OpenAPI component `LicensesUpdateDocument`.
 */
export const licensesUpdateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("licenses"),
    id: idSchema,
    attributes: z.object({
      /**
       * Plan id from the product's `plans`. Omitted on acquisition: the product's `defaultPlan`.
       */
      plan: z.string().optional(),
      /**
       * `trial`, `active` and `cancelled` (until `endsAt`) give access. `suspended` is set and lifted by operators only. `pending` is reserved for an acquisition waiting for an outside step (for example a later payment); v1 never produces it, but clients must accept it.
       */
      status: z.enum(["pending", "trial", "active", "cancelled", "expired", "suspended"]).optional(),
      /**
       * End of the trial; the license expires then unless it was made `active`. Set or extended by operators only.
       */
      trialEndsAt: timestampSchema.nullable().optional(),
      /**
       * When access ends: set by cancelling a trial or by an operator for a fixed term. Null: open-ended. Written by operators only.
       */
      endsAt: timestampSchema.nullable().optional(),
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
    }),
  }),
});
