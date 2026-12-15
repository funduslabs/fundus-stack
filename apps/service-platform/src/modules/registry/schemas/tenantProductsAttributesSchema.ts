import { z } from "zod";
import { timestampSchema } from "../../../shared/schemas/timestampSchema.ts";

/**
 * The OpenAPI component `TenantProductsAttributes`.
 */
export const tenantProductsAttributesSchema = z.object({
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
   * Whether the installation can serve the product now.
   *
   * Read-only: set by the server, ignored in requests.
   */
  status: z.enum(["available", "incompatible", "unreachable"]).optional(),
  /**
   * Whether the product is enabled for the tenant. Changed by `PATCH`.
   */
  enabled: z.boolean().optional(),
  /**
   * When the product was enabled for the tenant; `null` while it is not enabled.
   *
   * Read-only: set by the server, ignored in requests.
   */
  enabledAt: timestampSchema.nullable().optional(),
  /**
   * How many active users of the tenant hold the permission `<slug>.use`, as a number and never with names; `null` while the product is not enabled. It counts who may use the product, not who did.
   *
   * Read-only: set by the server, ignored in requests.
   */
  activeUsers: z.number().int().min(0).nullable().optional(),
});
