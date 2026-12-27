import { z } from "zod";
import { listLinksSchema } from "../../../schemas/listLinksSchema.ts";
import { listMetaSchema } from "../../../schemas/listMetaSchema.ts";
import { proxyRoutesSchema } from "./proxyRoutesSchema.ts";

/**
 * The OpenAPI component `ProxyRoutesListDocument`.
 */
export const proxyRoutesListDocumentSchema = z.object({
  data: z.array(proxyRoutesSchema),
  included: z.array(z.record(z.string(), z.unknown())).optional(),
  links: listLinksSchema.optional(),
  meta: listMetaSchema.optional(),
});
