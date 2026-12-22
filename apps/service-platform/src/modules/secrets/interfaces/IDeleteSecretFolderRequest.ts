import type { z } from "zod";
import type { deleteSecretFolderPathSchema } from "../schemas/deleteSecretFolderPathSchema.ts";
import type { deleteSecretFolderHeadersSchema } from "../schemas/deleteSecretFolderHeadersSchema.ts";

/** What `deleteSecretFolderHandler` reads from the request. */
export interface IDeleteSecretFolderRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof deleteSecretFolderPathSchema>;
  /** The validated header parameters. */
  readonly headers: z.infer<typeof deleteSecretFolderHeadersSchema>;
}
