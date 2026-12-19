import { z } from "zod";

/**
 * An `ObjectRef` as SpiceDB stores it, whose id may contain `/`, e.g. a
 * permission of a customer service, `customer_permission:<tenant>/x-invoices/approve`.
 * Only responses use it.
 *
 * @example "mcp_gateway/server:srv_1"
 *
 * The OpenAPI component `StoredObjectRef`.
 */
export const storedObjectRefSchema = z.string().regex(new RegExp("^[a-z0-9_/-]+:[A-Za-z0-9_/|=+-]+$", "u"));
