import { z } from "zod";
import { timestampSchema } from "../../../schemas/timestampSchema.ts";

/** The OpenAPI component `SecretEntriesAttributes`. */
export const secretEntriesAttributesSchema = z.object({
  kind: z.enum(["secret", "folder"]).optional(),
  name: z.string().optional(),
  /** Where the entry is, below the folder the source backs. */
  path: z.string().optional(),
  /** Whether a reference can name the entry. */
  isBindable: z.boolean().optional(),
  reference: z.string().optional(),
  version: z.string().optional(),
  updatedAt: timestampSchema.optional(),
});
