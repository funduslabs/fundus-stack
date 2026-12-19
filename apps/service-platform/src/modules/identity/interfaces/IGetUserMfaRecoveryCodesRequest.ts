import type { z } from "zod";
import type { getUserMfaRecoveryCodesPathSchema } from "../schemas/getUserMfaRecoveryCodesPathSchema.ts";
import type { getUserMfaRecoveryCodesQuerySchema } from "../schemas/getUserMfaRecoveryCodesQuerySchema.ts";

/**
 * What `getUserMfaRecoveryCodesHandler` reads from the request.
 */
export interface IGetUserMfaRecoveryCodesRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof getUserMfaRecoveryCodesPathSchema>;
  /** The validated query parameters. */
  readonly query: z.infer<typeof getUserMfaRecoveryCodesQuerySchema>;
}
