import { z } from "zod";
import { customerServicesSchema } from "./customerServicesSchema.ts";

/**
 * The OpenAPI component `CustomerServicesDocument`.
 */
export const customerServicesDocumentSchema = z.object({
  data: customerServicesSchema,
  included: z.array(z.record(z.string(), z.unknown())).optional(),
});
