import { z } from "zod";
import { listLinksSchema } from "../../../schemas/listLinksSchema.ts";
import { listMetaSchema } from "../../../schemas/listMetaSchema.ts";
import { customerServicesSchema } from "./customerServicesSchema.ts";

/**
 * The OpenAPI component `CustomerServicesListDocument`.
 */
export const customerServicesListDocumentSchema = z.object({
  data: z.array(customerServicesSchema),
  included: z.array(z.record(z.string(), z.unknown())).optional(),
  links: listLinksSchema.optional(),
  meta: listMetaSchema.optional(),
});
