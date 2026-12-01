import type { z } from "zod";
import type { listServiceAccountTokensPathSchema } from "../schemas/listServiceAccountTokensPathSchema.ts";
import type { listServiceAccountTokensQuerySchema } from "../schemas/listServiceAccountTokensQuerySchema.ts";

/**
 * What `listServiceAccountTokensHandler` reads from the request.
 */
export interface ListServiceAccountTokensRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof listServiceAccountTokensPathSchema>;
  /** The validated query parameters. */
  readonly query: z.output<typeof listServiceAccountTokensQuerySchema>;
}
