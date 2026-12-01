import { z } from "zod";

/**
 * `<namespace>.<name>`: `platform` or a product namespace (the slug in snake case).
 *
 * @example "platform.manage_users", "mcp_gateway.use"
 *
 * The OpenAPI component `PermissionId`.
 */
export const permissionIdSchema = z.string().regex(new RegExp("^[a-z][a-z0-9_]*\\.[a-z][a-z0-9_]*$", "u"));
