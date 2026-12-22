import { z } from "zod";
import { timestampSchema } from "../../../schemas/timestampSchema.ts";

/** The OpenAPI component `SecretFoldersAttributes`. */
export const secretFoldersAttributesSchema = z.object({
  /** The last segment of the path; empty for the root. */
  name: z.string().optional(),
  /** The full path, `/` for the root. */
  path: z.string().optional(),
  /** The name of the source that backs the folder; absent for the internal store. */
  sourceName: z.string().optional(),
  /** The path in the source the folder stands for. */
  sourcePath: z.string().nullable().optional(),
  createdAt: timestampSchema.optional(),
  updatedAt: timestampSchema.optional(),
});
