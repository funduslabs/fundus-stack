import type { z } from "zod";
import type { listSecretFoldersQuerySchema } from "../schemas/listSecretFoldersQuerySchema.ts";

/** What `listSecretFoldersHandler` reads from the request. */
export interface IListSecretFoldersRequest {
  /** The validated query parameters. */
  readonly query: z.infer<typeof listSecretFoldersQuerySchema>;
}
