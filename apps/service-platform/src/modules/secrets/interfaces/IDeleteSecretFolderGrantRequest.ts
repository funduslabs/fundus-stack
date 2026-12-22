import type { z } from "zod";
import type { deleteSecretFolderGrantPathSchema } from "../schemas/deleteSecretFolderGrantPathSchema.ts";
import type { deleteSecretFolderGrantHeadersSchema } from "../schemas/deleteSecretFolderGrantHeadersSchema.ts";

/** What `deleteSecretFolderGrantHandler` reads from the request. */
export interface IDeleteSecretFolderGrantRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof deleteSecretFolderGrantPathSchema>;
  /** The validated header parameters. */
  readonly headers: z.infer<typeof deleteSecretFolderGrantHeadersSchema>;
}
