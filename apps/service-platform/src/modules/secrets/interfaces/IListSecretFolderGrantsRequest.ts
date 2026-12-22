import type { z } from "zod";
import type { listSecretFolderGrantsPathSchema } from "../schemas/listSecretFolderGrantsPathSchema.ts";
import type { listSecretFolderGrantsQuerySchema } from "../schemas/listSecretFolderGrantsQuerySchema.ts";

/** What `listSecretFolderGrantsHandler` reads from the request. */
export interface IListSecretFolderGrantsRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof listSecretFolderGrantsPathSchema>;
  /** The validated query parameters. */
  readonly query: z.infer<typeof listSecretFolderGrantsQuerySchema>;
}
