import { z } from "zod";
import { productPlanSchema } from "./productPlanSchema.ts";

/**
 * The OpenAPI component `ProductsAttributes`.
 */
export const productsAttributesSchema = z.object({
  /**
   * Read-only: set by the server, ignored in requests.
   */
  name: z.string().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  description: z.string().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  version: z.string().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  manifestUrl: z.url().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  status: z.enum(["available", "incompatible", "unreachable"]).optional(),
  /**
   * Declares OAuth protected resource paths in its manifest.
   *
   * Read-only: set by the server, ignored in requests.
   */
  oauthResource: z.boolean().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  plans: z.array(productPlanSchema).optional(),
  /**
   * Plan id used when an acquisition names none.
   *
   * Read-only: set by the server, ignored in requests.
   */
  defaultPlan: z.string().optional(),
});
