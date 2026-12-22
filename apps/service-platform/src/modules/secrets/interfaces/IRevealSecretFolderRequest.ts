import type { z } from "zod";
import type { revealSecretFolderPathSchema } from "../schemas/revealSecretFolderPathSchema.ts";
import type { secretEntriesRevealDocumentSchema } from "../schemas/secretEntriesRevealDocumentSchema.ts";

/** What `revealSecretFolderHandler` reads from the request. */
export interface IRevealSecretFolderRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof revealSecretFolderPathSchema>;
  /** The validated document. */
  readonly body: z.infer<typeof secretEntriesRevealDocumentSchema>;
}
