import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";
import { customerServicesAttributesSchema } from "./customerServicesAttributesSchema.ts";

/**
 * The OpenAPI component `CustomerServices`.
 */
export const customerServicesSchema = z.object({
  type: z.literal("customer-services"),
  id: idSchema,
  attributes: customerServicesAttributesSchema,
  links: z
    .object({
      self: z.string().optional(),
    })
    .optional(),
});
