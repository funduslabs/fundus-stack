import { z } from "zod";
import { sessionsSchema } from "./sessionsSchema.ts";

/**
 * The OpenAPI component `SessionsDocument`.
 */
export const sessionsDocumentSchema = z.object({
  data: sessionsSchema,
  included: z.array(z.record(z.string(), z.unknown())).optional(),
});
