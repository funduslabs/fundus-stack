import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";
import { timestampSchema } from "../../../schemas/timestampSchema.ts";

/**
 * The OpenAPI component `ServiceAccountsUpdateDocument`.
 */
export const serviceAccountsUpdateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("service-accounts"),
    id: idSchema,
    attributes: z.object({
      name: z.string().min(1).max(120).optional(),
      description: z.string().max(500).optional(),
      status: z.enum(["active", "suspended"]).optional(),
      /**
       * Optional; the account is suspended when it expires.
       */
      expiresAt: timestampSchema.nullable().optional(),
    }),
  }),
});
