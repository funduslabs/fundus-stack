import type { z } from "zod";
import type { getCustomerModulePathSchema } from "../schemas/getCustomerModulePathSchema.ts";
import type { getCustomerModuleQuerySchema } from "../schemas/getCustomerModuleQuerySchema.ts";

/**
 * What `getCustomerModuleHandler` reads from the request.
 */
export interface GetCustomerModuleRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof getCustomerModulePathSchema>;
  /** The validated query parameters. */
  readonly query: z.output<typeof getCustomerModuleQuerySchema>;
}
