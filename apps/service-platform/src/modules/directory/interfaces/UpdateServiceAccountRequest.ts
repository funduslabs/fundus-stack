import type { z } from "zod";
import type { updateServiceAccountPathSchema } from "../schemas/updateServiceAccountPathSchema.ts";
import type { updateServiceAccountHeadersSchema } from "../schemas/updateServiceAccountHeadersSchema.ts";
import type { serviceAccountsUpdateDocumentSchema } from "../schemas/serviceAccountsUpdateDocumentSchema.ts";

/**
 * What `updateServiceAccountHandler` reads from the request.
 */
export interface UpdateServiceAccountRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof updateServiceAccountPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof updateServiceAccountHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof serviceAccountsUpdateDocumentSchema>;
}
