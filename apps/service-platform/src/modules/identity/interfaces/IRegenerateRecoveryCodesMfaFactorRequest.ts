import type { z } from "zod";
import type { regenerateRecoveryCodesMfaFactorPathSchema } from "../schemas/regenerateRecoveryCodesMfaFactorPathSchema.ts";

/**
 * What `regenerateRecoveryCodesMfaFactorHandler` reads from the request.
 */
export interface IRegenerateRecoveryCodesMfaFactorRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof regenerateRecoveryCodesMfaFactorPathSchema>;
}
