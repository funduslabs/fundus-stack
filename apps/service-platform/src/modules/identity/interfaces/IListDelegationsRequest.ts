import type { z } from "zod";
import type { listDelegationsQuerySchema } from "../schemas/listDelegationsQuerySchema.ts";

/**
 * What `listDelegationsHandler` reads from the request.
 */
export interface IListDelegationsRequest {
  /** The validated query parameters. */
  readonly query: z.infer<typeof listDelegationsQuerySchema>;
}
