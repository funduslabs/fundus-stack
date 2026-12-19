import type { z } from "zod";
import type { createServiceAccountHeadersSchema } from "../schemas/createServiceAccountHeadersSchema.ts";
import type { serviceAccountsCreateDocumentSchema } from "../schemas/serviceAccountsCreateDocumentSchema.ts";

/**
 * What `createServiceAccountHandler` reads from the request.
 */
export interface ICreateServiceAccountRequest {
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof createServiceAccountHeadersSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof serviceAccountsCreateDocumentSchema>;
}
