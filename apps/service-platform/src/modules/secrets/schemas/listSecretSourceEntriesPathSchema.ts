import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/** Path parameters of `listSecretSourceEntries` (GET /secret-sources/{secretSourceId}/secret-entries). */
export const listSecretSourceEntriesPathSchema = z.object({
  secretSourceId: idSchema,
});
