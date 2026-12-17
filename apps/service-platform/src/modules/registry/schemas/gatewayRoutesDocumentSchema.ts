import { z } from "zod";
import { gatewayRoutesSchema } from "./gatewayRoutesSchema.ts";

/**
 * The OpenAPI component `GatewayRoutesDocument`.
 */
export const gatewayRoutesDocumentSchema = z.object({
  data: gatewayRoutesSchema,
  included: z.array(z.record(z.string(), z.unknown())).optional(),
});
