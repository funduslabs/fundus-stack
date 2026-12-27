import { z } from "zod";

/**
 * `<type>:<id>`, e.g. `gateway/server:srv_1`, or a resource of a customer service, `x-invoices/invoice:42`.
 *
 * @example "gateway/server:srv_1"
 *
 * The OpenAPI component `ObjectRef`.
 */
export const objectRefSchema = z.string().regex(new RegExp("^[a-z0-9_/-]+:[A-Za-z0-9_|=+-]+$", "u"));
