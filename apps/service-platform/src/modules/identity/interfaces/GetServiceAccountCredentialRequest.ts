import type { z } from "zod";
import type { getServiceAccountCredentialPathSchema } from "../schemas/getServiceAccountCredentialPathSchema.ts";
import type { getServiceAccountCredentialQuerySchema } from "../schemas/getServiceAccountCredentialQuerySchema.ts";

/**
 * What `getServiceAccountCredentialHandler` reads from the request.
 */
export interface GetServiceAccountCredentialRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof getServiceAccountCredentialPathSchema>;
  /** The validated query parameters. */
  readonly query: z.output<typeof getServiceAccountCredentialQuerySchema>;
}
