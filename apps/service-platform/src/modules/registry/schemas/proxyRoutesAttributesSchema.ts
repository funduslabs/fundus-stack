import { z } from "zod";
import { timestampSchema } from "../../../schemas/timestampSchema.ts";
import { proxyRouteTargetSchema } from "./proxyRouteTargetSchema.ts";

/**
 * The OpenAPI component `ProxyRoutesAttributes`.
 */
export const proxyRoutesAttributesSchema = z.object({
  /**
   * Read-only: set by the server, ignored in requests.
   */
  service: z.string().optional(),
  target: proxyRouteTargetSchema.optional(),
  url: z.url().max(2048).optional(),
  certificateAuthority: z.string().min(1).max(65536).nullable().optional(),
  isEnabled: z.boolean().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  createdAt: timestampSchema.optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  updatedAt: timestampSchema.optional(),
});
