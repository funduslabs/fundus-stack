import type { z } from "zod";
import type { listAuthorizedResourcesQuerySchema } from "../schemas/listAuthorizedResourcesQuerySchema.ts";
import type { listAuthorizedResourcesHeadersSchema } from "../schemas/listAuthorizedResourcesHeadersSchema.ts";

/**
 * What `listAuthorizedResourcesHandler` reads from the request.
 */
export interface IListAuthorizedResourcesRequest {
  /** The validated query parameters. */
  readonly query: z.infer<typeof listAuthorizedResourcesQuerySchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof listAuthorizedResourcesHeadersSchema>;
}
