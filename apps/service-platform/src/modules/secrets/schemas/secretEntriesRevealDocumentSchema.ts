import { z } from "zod";
import { entryPathSchema } from "./entryPathSchema.ts";
import { secretNameSchema } from "./secretNameSchema.ts";

/** The OpenAPI component `SecretEntriesRevealDocument`: which secret of a source to show. */
export const secretEntriesRevealDocumentSchema = z.object({
  data: z.strictObject({
    type: z.literal("secret-entries"),
    attributes: z.strictObject({ path: entryPathSchema, name: secretNameSchema }),
  }),
});
