import { z } from "zod";
import { proxyRouteTargetSchema } from "./proxyRouteTargetSchema.ts";

/**
 * The OpenAPI component `ProxyRoutesCreateDocument`.
 */
export const proxyRoutesCreateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("proxy-routes"),
    attributes: z.object({
      target: proxyRouteTargetSchema,
      url: z.url().max(2048),
      /** A public authority when left out. */
      certificateAuthority: z.string().min(1).max(65536).optional(),
      /** Off when left out. */
      isEnabled: z.boolean().optional(),
    }),
  }),
});
