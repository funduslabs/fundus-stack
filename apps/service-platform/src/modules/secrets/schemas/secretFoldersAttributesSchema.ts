import { z } from "zod";
import { timestampSchema } from "../../../schemas/timestampSchema.ts";

/** The OpenAPI component `SecretFoldersAttributes`. */
export const secretFoldersAttributesSchema = z.object({
  /** The last segment of the path; empty for the root. */
  name: z.string().optional(),
  /** The full path, `/` for the root. */
  path: z.string().optional(),
  createdAt: timestampSchema.optional(),
  updatedAt: timestampSchema.optional(),
});
