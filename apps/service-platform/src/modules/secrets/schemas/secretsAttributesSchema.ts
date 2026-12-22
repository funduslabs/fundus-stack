import { z } from "zod";
import { timestampSchema } from "../../../schemas/timestampSchema.ts";

/** The OpenAPI component `SecretsAttributes`: everything about a secret but its value. */
export const secretsAttributesSchema = z.object({
  name: z.string().optional(),
  /** The path of the folder. */
  path: z.string().optional(),
  /** `secret://<folder>/<NAME>`, what products store. */
  reference: z.string().optional(),
  description: z.string().optional(),
  /** The name of the source the secret is in; absent for the internal store. */
  sourceName: z.string().nullable().optional(),
  /** Changes with every new value; compare it, but read nothing else into it. */
  version: z.string().optional(),
  createdAt: timestampSchema.optional(),
  updatedAt: timestampSchema.optional(),
});
