import { z } from "zod";
import { timestampSchema } from "../../../shared/schemas/timestampSchema.ts";

/**
 * The OpenAPI component `PersonalAccessTokensCreateDocument`.
 */
export const personalAccessTokensCreateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("personal-access-tokens"),
    attributes: z.object({
      name: z.string().min(1).max(120),
      /**
       * Optional; no expiry when null.
       */
      expiresAt: timestampSchema.nullable().optional(),
    }),
  }),
});
