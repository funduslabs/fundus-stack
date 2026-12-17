import { z } from "zod";
import { authorizedApplicationsSchema } from "./authorizedApplicationsSchema.ts";

/**
 * The OpenAPI component `AuthorizedApplicationsDocument`.
 */
export const authorizedApplicationsDocumentSchema = z.object({
  data: authorizedApplicationsSchema,
  included: z.array(z.record(z.string(), z.unknown())).optional(),
});
