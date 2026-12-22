import type { z } from "zod";
import type { importSecretFolderHeadersSchema } from "../schemas/importSecretFolderHeadersSchema.ts";
import type { importSecretFolderPathSchema } from "../schemas/importSecretFolderPathSchema.ts";
import type { secretFoldersImportDocumentSchema } from "../schemas/secretFoldersImportDocumentSchema.ts";

/** What `importSecretFolderHandler` reads from the request. */
export interface IImportSecretFolderRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof importSecretFolderPathSchema>;
  /** The validated header parameters. */
  readonly headers: z.infer<typeof importSecretFolderHeadersSchema>;
  /** The validated document. */
  readonly body: z.infer<typeof secretFoldersImportDocumentSchema>;
}
