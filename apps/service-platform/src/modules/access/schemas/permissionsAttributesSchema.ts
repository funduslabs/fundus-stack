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
  /**
   * Only users may hold it: it cannot be given to a service account or team,
   * and a role grants it only to the users among its assignees.
   *
   * Read-only: set by the server, ignored in requests.
   */
  isPeopleOnly: z.boolean().optional(),
});
