import type { z } from "zod";
import type { createServiceAccountCredentialHeadersSchema } from "../schemas/createServiceAccountCredentialHeadersSchema.ts";
import type { createServiceAccountCredentialPathSchema } from "../schemas/createServiceAccountCredentialPathSchema.ts";
import type { serviceAccountCredentialsCreateDocumentSchema } from "../schemas/serviceAccountCredentialsCreateDocumentSchema.ts";

/**
 * What `createServiceAccountCredentialHandler` reads from the request.
 */
export interface ICreateServiceAccountCredentialRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof createServiceAccountCredentialPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof createServiceAccountCredentialHeadersSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof serviceAccountCredentialsCreateDocumentSchema>;
}
