import type { z } from "zod";
import type { createSecretPathSchema } from "../schemas/createSecretPathSchema.ts";
import type { createSecretHeadersSchema } from "../schemas/createSecretHeadersSchema.ts";
import type { secretsCreateDocumentSchema } from "../schemas/secretsCreateDocumentSchema.ts";

/** What `createSecretHandler` reads from the request. */
export interface ICreateSecretRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof createSecretPathSchema>;
  /** The validated header parameters. */
  readonly headers: z.infer<typeof createSecretHeadersSchema>;
  /** The validated document. */
  readonly body: z.infer<typeof secretsCreateDocumentSchema>;
}
