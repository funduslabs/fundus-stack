import { z } from "zod";

/**
 * `<slug>.<name>`: `platform` or a product slug, then the name in snake case.
 *
 * @example "platform.manage_users", "mcp-gateway.use"
 *
 * The OpenAPI component `PermissionId`.
 */
export const permissionIdSchema = z.string().regex(new RegExp("^[a-z][a-z0-9-]*\\.[a-z][a-z0-9_]*$", "u"));
