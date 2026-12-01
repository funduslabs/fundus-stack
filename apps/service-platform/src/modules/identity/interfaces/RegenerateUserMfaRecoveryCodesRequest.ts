import type { z } from "zod";
import type { regenerateUserMfaRecoveryCodesPathSchema } from "../schemas/regenerateUserMfaRecoveryCodesPathSchema.ts";

/**
 * What `regenerateUserMfaRecoveryCodesHandler` reads from the request.
 */
export interface RegenerateUserMfaRecoveryCodesRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof regenerateUserMfaRecoveryCodesPathSchema>;
}
