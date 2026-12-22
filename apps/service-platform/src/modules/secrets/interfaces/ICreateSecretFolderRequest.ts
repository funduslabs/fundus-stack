import type { z } from "zod";
import type { createSecretFolderPathSchema } from "../schemas/createSecretFolderPathSchema.ts";
import type { createSecretFolderHeadersSchema } from "../schemas/createSecretFolderHeadersSchema.ts";
import type { secretFoldersCreateDocumentSchema } from "../schemas/secretFoldersCreateDocumentSchema.ts";

/** What `createSecretFolderHandler` reads from the request. */
export interface ICreateSecretFolderRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof createSecretFolderPathSchema>;
  /** The validated header parameters. */
  readonly headers: z.infer<typeof createSecretFolderHeadersSchema>;
  /** The validated document. */
  readonly body: z.infer<typeof secretFoldersCreateDocumentSchema>;
}
