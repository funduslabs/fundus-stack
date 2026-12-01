import { z } from "zod";
import { timestampSchema } from "../../../shared/schemas/timestampSchema.ts";
import { toOneSchema } from "../../../shared/schemas/toOneSchema.ts";

/**
 * The OpenAPI component `ServiceAccountsCreateDocument`.
 */
export const serviceAccountsCreateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("service-accounts"),
    attributes: z.object({
      name: z.string().min(1).max(120),
      description: z.string().max(500).optional(),
      status: z.enum(["active", "suspended"]).optional(),
      /**
       * Optional; the account is suspended when it expires.
       */
      expiresAt: timestampSchema.nullable().optional(),
    }),
    relationships: z.object({
      owner: toOneSchema,
    }),
  }),
});
