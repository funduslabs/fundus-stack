import type { z } from "zod";
import type { updateSecretSourcePathSchema } from "../schemas/updateSecretSourcePathSchema.ts";
import type { updateSecretSourceHeadersSchema } from "../schemas/updateSecretSourceHeadersSchema.ts";
import type { secretSourcesUpdateDocumentSchema } from "../schemas/secretSourcesUpdateDocumentSchema.ts";

/** What `updateSecretSourceHandler` reads from the request. */
export interface IUpdateSecretSourceRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof updateSecretSourcePathSchema>;
  /** The validated header parameters. */
  readonly headers: z.infer<typeof updateSecretSourceHeadersSchema>;
  /** The validated document. */
  readonly body: z.infer<typeof secretSourcesUpdateDocumentSchema>;
}
