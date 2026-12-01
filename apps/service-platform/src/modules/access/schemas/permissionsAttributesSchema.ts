import { z } from "zod";

/**
 * The OpenAPI component `PermissionsAttributes`.
 */
export const permissionsAttributesSchema = z.object({
  /**
   * Label in the caller's locale.
   *
   * Read-only: set by the server, ignored in requests.
   */
  name: z.string().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  description: z.string().optional(),
  /**
   * `platform` or the product's namespace.
   *
   * Read-only: set by the server, ignored in requests.
   *
   * @example "platform", "mcp_gateway"
   */
  namespace: z.string().optional(),
});
