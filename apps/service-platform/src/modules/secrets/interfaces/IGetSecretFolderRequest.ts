import type { z } from "zod";
import type { getSecretFolderPathSchema } from "../schemas/getSecretFolderPathSchema.ts";
import type { getSecretFolderQuerySchema } from "../schemas/getSecretFolderQuerySchema.ts";

/** What `getSecretFolderHandler` reads from the request. */
export interface IGetSecretFolderRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof getSecretFolderPathSchema>;
  /** The validated query parameters. */
  readonly query: z.infer<typeof getSecretFolderQuerySchema>;
}
