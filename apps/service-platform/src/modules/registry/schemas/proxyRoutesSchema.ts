import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";
import { proxyRoutesAttributesSchema } from "./proxyRoutesAttributesSchema.ts";

/**
 * The OpenAPI component `ProxyRoutes`.
 */
export const proxyRoutesSchema = z.object({
  type: z.literal("proxy-routes"),
  id: idSchema,
  attributes: proxyRoutesAttributesSchema,
  links: z
    .object({
      self: z.string().optional(),
    })
    .optional(),
});
