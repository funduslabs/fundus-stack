import type { z } from "zod";
import type { listAuthorizedResourcesHeadersSchema } from "../schemas/listAuthorizedResourcesHeadersSchema.ts";
import type { IListSubjectResourcesQuery } from "./IListSubjectResourcesQuery.ts";

/**
 * What `listSubjectResourcesHandler` reads from the request.
 */
export interface IListSubjectResourcesRequest {
  /** The validated query parameters. */
  readonly query: IListSubjectResourcesQuery;
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof listAuthorizedResourcesHeadersSchema>;
}
