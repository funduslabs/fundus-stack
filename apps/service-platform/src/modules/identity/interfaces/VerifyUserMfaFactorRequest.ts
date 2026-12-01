import type { z } from "zod";
import type { verifyUserMfaFactorPathSchema } from "../schemas/verifyUserMfaFactorPathSchema.ts";
import type { verifyUserMfaFactorHeadersSchema } from "../schemas/verifyUserMfaFactorHeadersSchema.ts";
import type { verifyUserMfaFactorRequestBodySchema } from "../schemas/verifyUserMfaFactorRequestBodySchema.ts";

/**
 * What `verifyUserMfaFactorHandler` reads from the request.
 */
export interface VerifyUserMfaFactorRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof verifyUserMfaFactorPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof verifyUserMfaFactorHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof verifyUserMfaFactorRequestBodySchema>;
}
