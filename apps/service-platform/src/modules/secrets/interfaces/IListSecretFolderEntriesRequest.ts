import type { z } from "zod";
import type { listSecretFolderEntriesPathSchema } from "../schemas/listSecretFolderEntriesPathSchema.ts";
import type { listSecretFolderEntriesQuerySchema } from "../schemas/listSecretFolderEntriesQuerySchema.ts";

/** What `listSecretFolderEntriesHandler` reads from the request. */
export interface IListSecretFolderEntriesRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof listSecretFolderEntriesPathSchema>;
  /** The validated query parameters. */
  readonly query: z.infer<typeof listSecretFolderEntriesQuerySchema>;
}
