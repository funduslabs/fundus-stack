import type { z } from "zod";
import type { getUserMfaRecoveryCodesPathSchema } from "../schemas/getUserMfaRecoveryCodesPathSchema.ts";
import type { getUserMfaRecoveryCodesQuerySchema } from "../schemas/getUserMfaRecoveryCodesQuerySchema.ts";

/**
 * What `getUserMfaRecoveryCodesHandler` reads from the request.
 */
export interface GetUserMfaRecoveryCodesRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof getUserMfaRecoveryCodesPathSchema>;
  /** The validated query parameters. */
  readonly query: z.output<typeof getUserMfaRecoveryCodesQuerySchema>;
}
