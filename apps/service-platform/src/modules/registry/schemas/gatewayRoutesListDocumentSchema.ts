import { z } from "zod";
import { listLinksSchema } from "../../../schemas/listLinksSchema.ts";
import { listMetaSchema } from "../../../schemas/listMetaSchema.ts";
import { gatewayRoutesSchema } from "./gatewayRoutesSchema.ts";

/**
 * The OpenAPI component `GatewayRoutesListDocument`.
 */
export const gatewayRoutesListDocumentSchema = z.object({
  data: z.array(gatewayRoutesSchema),
  included: z.array(z.record(z.string(), z.unknown())).optional(),
  links: listLinksSchema.optional(),
  meta: listMetaSchema.optional(),
});
