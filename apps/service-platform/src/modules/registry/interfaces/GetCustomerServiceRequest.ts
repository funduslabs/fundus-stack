import type { z } from "zod";
import type { getCustomerServicePathSchema } from "../schemas/getCustomerServicePathSchema.ts";
import type { getCustomerServiceQuerySchema } from "../schemas/getCustomerServiceQuerySchema.ts";

/**
 * What `getCustomerServiceHandler` reads from the request.
 */
export interface GetCustomerServiceRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof getCustomerServicePathSchema>;
  /** The validated query parameters. */
  readonly query: z.output<typeof getCustomerServiceQuerySchema>;
}
