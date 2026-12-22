import type { z } from "zod";
import type { getSecretFolderGrantPathSchema } from "../schemas/getSecretFolderGrantPathSchema.ts";
import type { getSecretFolderGrantQuerySchema } from "../schemas/getSecretFolderGrantQuerySchema.ts";

/** What `getSecretFolderGrantHandler` reads from the request. */
export interface IGetSecretFolderGrantRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof getSecretFolderGrantPathSchema>;
  /** The validated query parameters. */
  readonly query: z.infer<typeof getSecretFolderGrantQuerySchema>;
}
