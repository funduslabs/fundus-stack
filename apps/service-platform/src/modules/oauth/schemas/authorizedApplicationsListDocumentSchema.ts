import { z } from "zod";
import { authorizedApplicationsSchema } from "./authorizedApplicationsSchema.ts";
import { listLinksSchema } from "../../../shared/schemas/listLinksSchema.ts";
import { listMetaSchema } from "../../../shared/schemas/listMetaSchema.ts";

/**
 * The OpenAPI component `AuthorizedApplicationsListDocument`.
 */
export const authorizedApplicationsListDocumentSchema = z.object({
  data: z.array(authorizedApplicationsSchema),
  included: z.array(z.record(z.string(), z.unknown())).optional(),
  links: listLinksSchema.optional(),
  meta: listMetaSchema.optional(),
});
