import { z } from "zod";
import { listLinksSchema } from "../../../shared/schemas/listLinksSchema.ts";
import { listMetaSchema } from "../../../shared/schemas/listMetaSchema.ts";
import { sessionsSchema } from "./sessionsSchema.ts";

/**
 * The OpenAPI component `SessionsListDocument`.
 */
export const sessionsListDocumentSchema = z.object({
  data: z.array(sessionsSchema),
  included: z.array(z.record(z.string(), z.unknown())).optional(),
  links: listLinksSchema.optional(),
  meta: listMetaSchema.optional(),
});
