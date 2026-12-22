import type { z } from "zod";
import type { listSecretFolderSubfoldersPathSchema } from "../schemas/listSecretFolderSubfoldersPathSchema.ts";
import type { listSecretFolderSubfoldersQuerySchema } from "../schemas/listSecretFolderSubfoldersQuerySchema.ts";

/** What `listSecretFolderSubfoldersHandler` reads from the request. */
export interface IListSecretFolderSubfoldersRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof listSecretFolderSubfoldersPathSchema>;
  /** The validated query parameters. */
  readonly query: z.infer<typeof listSecretFolderSubfoldersQuerySchema>;
}
