import type { z } from "zod";
import type { listUserTokensPathSchema } from "../schemas/listUserTokensPathSchema.ts";
import type { listUserTokensQuerySchema } from "../schemas/listUserTokensQuerySchema.ts";

/**
 * What `listUserTokensHandler` reads from the request.
 */
export interface ListUserTokensRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof listUserTokensPathSchema>;
  /** The validated query parameters. */
  readonly query: z.output<typeof listUserTokensQuerySchema>;
}
