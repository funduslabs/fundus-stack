import { z } from "zod";

/**
 * `<type>:<id>`, e.g. `mcp_gateway/server:srv_1`.
 *
 * @example "mcp_gateway/server:srv_1"
 *
 * The OpenAPI component `ObjectRef`.
 */
export const objectRefSchema = z.string().regex(new RegExp("^[a-z0-9_/]+:[A-Za-z0-9_|=+-]+$", "u"));
