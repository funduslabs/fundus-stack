import { z } from "zod";
import { secretSourceStateSchema } from "./secretSourceStateSchema.ts";
import { secretSourcesSchema } from "./secretSourcesSchema.ts";

/** The OpenAPI component `SecretSourcesDocument`. */
export const secretSourcesDocumentSchema = z.object({
  data: secretSourcesSchema,
  /** What the source answered, when the operation asked it. */
  meta: z.object({ state: secretSourceStateSchema }).optional(),
});
