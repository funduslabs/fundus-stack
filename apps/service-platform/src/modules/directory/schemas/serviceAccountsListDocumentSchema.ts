import { z } from "zod";
import { listLinksSchema } from "../../../shared/schemas/listLinksSchema.ts";
import { listMetaSchema } from "../../../shared/schemas/listMetaSchema.ts";
import { serviceAccountsSchema } from "./serviceAccountsSchema.ts";

/**
 * The OpenAPI component `ServiceAccountsListDocument`.
 */
export const serviceAccountsListDocumentSchema = z.object({
  data: z.array(serviceAccountsSchema),
  included: z.array(z.record(z.string(), z.unknown())).optional(),
  links: listLinksSchema.optional(),
  meta: listMetaSchema.optional(),
});
