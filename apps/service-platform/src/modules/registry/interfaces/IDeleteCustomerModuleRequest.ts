import type { z } from "zod";
import type { deleteCustomerModuleHeadersSchema } from "../schemas/deleteCustomerModuleHeadersSchema.ts";
import type { deleteCustomerModulePathSchema } from "../schemas/deleteCustomerModulePathSchema.ts";

/**
 * What `deleteCustomerModuleHandler` reads from the request.
 */
export interface IDeleteCustomerModuleRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof deleteCustomerModulePathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof deleteCustomerModuleHeadersSchema>;
}
