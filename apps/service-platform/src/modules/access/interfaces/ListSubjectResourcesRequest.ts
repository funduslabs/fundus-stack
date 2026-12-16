import type { z } from "zod";
import type { listAuthorizedResourcesHeadersSchema } from "../schemas/listAuthorizedResourcesHeadersSchema.ts";
import type { ListSubjectResourcesQuery } from "./ListSubjectResourcesQuery.ts";

/**
 * What `listSubjectResourcesHandler` reads from the request.
 */
export interface ListSubjectResourcesRequest {
  /** The validated query parameters. */
  readonly query: ListSubjectResourcesQuery;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof listAuthorizedResourcesHeadersSchema>;
}
