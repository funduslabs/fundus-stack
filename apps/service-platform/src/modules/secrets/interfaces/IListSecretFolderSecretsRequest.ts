import type { z } from "zod";
import type { listSecretFolderSecretsPathSchema } from "../schemas/listSecretFolderSecretsPathSchema.ts";
import type { listSecretFolderSecretsQuerySchema } from "../schemas/listSecretFolderSecretsQuerySchema.ts";

/** What `listSecretFolderSecretsHandler` reads from the request. */
export interface IListSecretFolderSecretsRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof listSecretFolderSecretsPathSchema>;
  /** The validated query parameters. */
  readonly query: z.infer<typeof listSecretFolderSecretsQuerySchema>;
}
