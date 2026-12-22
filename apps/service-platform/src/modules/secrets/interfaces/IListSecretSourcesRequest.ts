import type { z } from "zod";
import type { listSecretSourcesQuerySchema } from "../schemas/listSecretSourcesQuerySchema.ts";

/** What `listSecretSourcesHandler` reads from the request. */
export interface IListSecretSourcesRequest {
  /** The validated query parameters. */
  readonly query: z.infer<typeof listSecretSourcesQuerySchema>;
}
