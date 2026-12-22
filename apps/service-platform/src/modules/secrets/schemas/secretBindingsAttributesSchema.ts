import { z } from "zod";
import { timestampSchema } from "../../../schemas/timestampSchema.ts";

/** The OpenAPI component `SecretBindingsAttributes`. */
export const secretBindingsAttributesSchema = z.object({
  reference: z.string().optional(),
  object: z.string().nullable().optional(),
  declaredName: z.string().nullable().optional(),
  createdAt: timestampSchema.optional(),
});
