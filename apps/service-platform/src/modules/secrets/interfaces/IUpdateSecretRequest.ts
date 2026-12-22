import type { z } from "zod";
import type { updateSecretPathSchema } from "../schemas/updateSecretPathSchema.ts";
import type { updateSecretHeadersSchema } from "../schemas/updateSecretHeadersSchema.ts";
import type { secretsUpdateDocumentSchema } from "../schemas/secretsUpdateDocumentSchema.ts";

/** What `updateSecretHandler` reads from the request. */
export interface IUpdateSecretRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof updateSecretPathSchema>;
  /** The validated header parameters. */
  readonly headers: z.infer<typeof updateSecretHeadersSchema>;
  /** The validated document. */
  readonly body: z.infer<typeof secretsUpdateDocumentSchema>;
}
