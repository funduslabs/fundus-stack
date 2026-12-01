import type { z } from "zod";
import type { listAuthorizedResourcesQuerySchema } from "../schemas/listAuthorizedResourcesQuerySchema.ts";
import type { listAuthorizedResourcesHeadersSchema } from "../schemas/listAuthorizedResourcesHeadersSchema.ts";

/**
 * What `listAuthorizedResourcesHandler` reads from the request.
 */
export interface ListAuthorizedResourcesRequest {
  /** The validated query parameters. */
  readonly query: z.output<typeof listAuthorizedResourcesQuerySchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof listAuthorizedResourcesHeadersSchema>;
}
