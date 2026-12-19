import type { z } from "zod";
import type { resetUserMfaFactorPathSchema } from "../schemas/resetUserMfaFactorPathSchema.ts";
import type { resetUserMfaFactorHeadersSchema } from "../schemas/resetUserMfaFactorHeadersSchema.ts";

/**
 * What `resetUserMfaFactorHandler` reads from the request.
 */
export interface IResetUserMfaFactorRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof resetUserMfaFactorPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof resetUserMfaFactorHeadersSchema>;
}
