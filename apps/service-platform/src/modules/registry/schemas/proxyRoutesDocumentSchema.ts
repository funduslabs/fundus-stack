import { z } from "zod";
import { proxyRoutesSchema } from "./proxyRoutesSchema.ts";

/**
 * The OpenAPI component `ProxyRoutesDocument`.
 */
export const proxyRoutesDocumentSchema = z.object({
  data: proxyRoutesSchema,
  included: z.array(z.record(z.string(), z.unknown())).optional(),
});
