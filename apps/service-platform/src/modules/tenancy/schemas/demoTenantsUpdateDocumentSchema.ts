import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";
import { timestampSchema } from "../../../schemas/timestampSchema.ts";
import { demoPersonSchema } from "./demoPersonSchema.ts";

/**
 * The OpenAPI component `DemoTenantsUpdateDocument`.
 */
export const demoTenantsUpdateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("demo-tenants"),
    id: idSchema,
    attributes: z.object({
      /**
       * As for operators: `active` and `suspended` reactivate and suspend, `deletion_due` marks the demo for deletion, `suspended` cancels that, `being_deleted` starts the final deletion. Not together with `phase`.
       */
      status: z.enum(["active", "suspended", "deletion_due", "being_deleted"]).optional(),
      /**
       * Moves the end of the demo to another date in the future; required with `phase: handed_over`.
       */
      expiresAt: timestampSchema.optional(),
      /**
       * Only forward: `closing` ends the filling with example data, `handed_over` hands the demo over to its `owner`.
       */
      phase: z.enum(["filling", "closing", "handed_over"]).optional(),
      /**
       * Who gets the demo; only and always with `phase: handed_over`. A real address, not one reserved for examples.
       *
       * Write-only: accepted in requests, never returned.
       */
      owner: demoPersonSchema.optional(),
    }),
  }),
});
