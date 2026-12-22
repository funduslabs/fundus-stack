import type { z } from "zod";
import type { createSecretSourceHeadersSchema } from "../schemas/createSecretSourceHeadersSchema.ts";
import type { secretSourcesCreateDocumentSchema } from "../schemas/secretSourcesCreateDocumentSchema.ts";

/** What `createSecretSourceHandler` reads from the request. */
export interface ICreateSecretSourceRequest {
  /** The validated header parameters. */
  readonly headers: z.infer<typeof createSecretSourceHeadersSchema>;
  /** The validated document. */
  readonly body: z.infer<typeof secretSourcesCreateDocumentSchema>;
}
