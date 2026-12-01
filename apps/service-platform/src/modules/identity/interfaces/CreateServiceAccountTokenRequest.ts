import type { z } from "zod";
import type { createServiceAccountTokenPathSchema } from "../schemas/createServiceAccountTokenPathSchema.ts";
import type { createServiceAccountTokenHeadersSchema } from "../schemas/createServiceAccountTokenHeadersSchema.ts";
import type { apiTokensCreateDocumentSchema } from "../schemas/apiTokensCreateDocumentSchema.ts";

/**
 * What `createServiceAccountTokenHandler` reads from the request.
 */
export interface CreateServiceAccountTokenRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof createServiceAccountTokenPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof createServiceAccountTokenHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof apiTokensCreateDocumentSchema>;
}
