import type { z } from "zod";
import type { listDelegationsQuerySchema } from "../schemas/listDelegationsQuerySchema.ts";

/**
 * What `listDelegationsHandler` reads from the request.
 */
export interface ListDelegationsRequest {
  /** The validated query parameters. */
  readonly query: z.output<typeof listDelegationsQuerySchema>;
}
