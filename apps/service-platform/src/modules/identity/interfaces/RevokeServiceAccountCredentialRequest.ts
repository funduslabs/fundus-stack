import type { z } from "zod";
import type { revokeServiceAccountCredentialPathSchema } from "../schemas/revokeServiceAccountCredentialPathSchema.ts";

/**
 * What `revokeServiceAccountCredentialHandler` reads from the request.
 */
export interface RevokeServiceAccountCredentialRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof revokeServiceAccountCredentialPathSchema>;
}
