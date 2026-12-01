import type { z } from "zod";
import type { listServiceAccountsQuerySchema } from "../schemas/listServiceAccountsQuerySchema.ts";

/**
 * What `listServiceAccountsHandler` reads from the request.
 */
export interface ListServiceAccountsRequest {
  /** The validated query parameters. */
  readonly query: z.output<typeof listServiceAccountsQuerySchema>;
}
