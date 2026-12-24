import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";
import { demoTenantsAttributesSchema } from "./demoTenantsAttributesSchema.ts";

/**
 * The OpenAPI component `DemoTenants`.
 */
export const demoTenantsSchema = z.object({
  type: z.literal("demo-tenants"),
  id: idSchema,
  attributes: demoTenantsAttributesSchema,
  relationships: z
    .object({
      /**
       * The invented owner, until the demo is handed over.
       */
      exampleOwner: z.object({ data: z.object({ type: z.literal("users"), id: idSchema }) }).optional(),
    })
    .optional(),
  links: z
    .object({
      self: z.string().optional(),
    })
    .optional(),
});
