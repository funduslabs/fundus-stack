import type { z } from "zod";
import type { deleteCustomerModuleHeadersSchema } from "../schemas/deleteCustomerModuleHeadersSchema.ts";
import type { deleteCustomerModulePathSchema } from "../schemas/deleteCustomerModulePathSchema.ts";

/**
 * What `deleteCustomerModuleHandler` reads from the request.
 */
export interface DeleteCustomerModuleRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof deleteCustomerModulePathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof deleteCustomerModuleHeadersSchema>;
}
