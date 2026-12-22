import { z } from "zod";

/** The OpenAPI component `SecretResolutionResult`: the value of one entry, or why there is none. */
export const secretResolutionResultSchema = z.object({
  /** The reference of the secret; absent for a declared name that is not bound. */
  reference: z.string().optional(),
  /** The declared name the service asked by. */
  declaredName: z.string().optional(),
  value: z.string().optional(),
  /** The version of the value. */
  version: z.string().optional(),
  error: z.object({ status: z.string(), code: z.string(), title: z.string(), detail: z.string() }).optional(),
});
