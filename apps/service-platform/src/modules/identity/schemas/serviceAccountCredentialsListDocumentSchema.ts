import { z } from "zod";
import { serviceAccountCredentialsSchema } from "./serviceAccountCredentialsSchema.ts";
import { listLinksSchema } from "../../../shared/schemas/listLinksSchema.ts";
import { listMetaSchema } from "../../../shared/schemas/listMetaSchema.ts";

/**
 * The OpenAPI component `ServiceAccountCredentialsListDocument`.
 */
export const serviceAccountCredentialsListDocumentSchema = z.object({
  data: z.array(serviceAccountCredentialsSchema),
  included: z.array(z.record(z.string(), z.unknown())).optional(),
  links: listLinksSchema.optional(),
  meta: listMetaSchema.optional(),
});
