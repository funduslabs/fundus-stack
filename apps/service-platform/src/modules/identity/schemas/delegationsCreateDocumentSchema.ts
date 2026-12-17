import { z } from "zod";
import { timestampSchema } from "../../../shared/schemas/timestampSchema.ts";

/**
 * The OpenAPI component `DelegationsCreateDocument`.
 */
export const delegationsCreateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("delegations"),
    attributes: z.object({
      /**
       * Slug of the service of the installation that may act for you.
       *
       * @example "notes"
       */
      service: z.string().min(1),
      /**
       * Slugs of the services the service may call for you; `platform` for the platform.
       */
      receivers: z.array(z.string().min(1)).min(1).max(20),
      /**
       * When the delegation ends by itself; at most 90 days away.
       */
      expiresAt: timestampSchema,
    }),
  }),
});
