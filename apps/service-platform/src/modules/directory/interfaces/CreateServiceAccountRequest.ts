import type { z } from "zod";
import type { createServiceAccountHeadersSchema } from "../schemas/createServiceAccountHeadersSchema.ts";
import type { serviceAccountsCreateDocumentSchema } from "../schemas/serviceAccountsCreateDocumentSchema.ts";

/**
 * What `createServiceAccountHandler` reads from the request.
 */
export interface CreateServiceAccountRequest {
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof createServiceAccountHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof serviceAccountsCreateDocumentSchema>;
}
