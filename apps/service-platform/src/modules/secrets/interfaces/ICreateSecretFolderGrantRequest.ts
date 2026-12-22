import type { IDirectoryOperations } from "../../../interfaces/IDirectoryOperations.ts";
import type { z } from "zod";
import type { createSecretFolderGrantPathSchema } from "../schemas/createSecretFolderGrantPathSchema.ts";
import type { createSecretFolderGrantHeadersSchema } from "../schemas/createSecretFolderGrantHeadersSchema.ts";
import type { secretFolderGrantsCreateDocumentSchema } from "../schemas/secretFolderGrantsCreateDocumentSchema.ts";

/** What `createSecretFolderGrantHandler` reads from the request. */
export interface ICreateSecretFolderGrantRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof createSecretFolderGrantPathSchema>;
  /** The validated header parameters. */
  readonly headers: z.infer<typeof createSecretFolderGrantHeadersSchema>;
  /** The validated document. */
  readonly body: z.infer<typeof secretFolderGrantsCreateDocumentSchema>;
  /** The directory, which knows the users and teams. */
  readonly directory: IDirectoryOperations;
}
