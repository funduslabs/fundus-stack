import { z } from "zod";
import { timestampSchema } from "../../../schemas/timestampSchema.ts";

/** The OpenAPI component `SecretSourcesAttributes`. */
export const secretSourcesAttributesSchema = z.object({
  slug: z.string().optional(),
  name: z.string().optional(),
  url: z.string().optional(),
  isMtlsEnabled: z.boolean().optional(),
  configurationUrl: z.string().nullable().optional(),
  createdAt: timestampSchema.optional(),
  updatedAt: timestampSchema.optional(),
});
