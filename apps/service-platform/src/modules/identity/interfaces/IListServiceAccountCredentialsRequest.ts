import type { z } from "zod";
import type { listServiceAccountCredentialsPathSchema } from "../schemas/listServiceAccountCredentialsPathSchema.ts";
import type { listServiceAccountCredentialsQuerySchema } from "../schemas/listServiceAccountCredentialsQuerySchema.ts";

/**
 * What `listServiceAccountCredentialsHandler` reads from the request.
 */
export interface IListServiceAccountCredentialsRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof listServiceAccountCredentialsPathSchema>;
  /** The validated query parameters. */
  readonly query: z.infer<typeof listServiceAccountCredentialsQuerySchema>;
}
