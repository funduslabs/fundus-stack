import type { z } from "zod";
import type { gatewayRoutesUpdateDocumentSchema } from "../schemas/gatewayRoutesUpdateDocumentSchema.ts";

/**
 * The OpenAPI component `GatewayRoutesUpdateDocument`, as its zod schema outputs it.
 */
export type IGatewayRoutesUpdateDocument = z.infer<typeof gatewayRoutesUpdateDocumentSchema>;
