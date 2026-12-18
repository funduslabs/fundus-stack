import type { z } from "zod";
import type { verifyMfaSignInPathSchema } from "../schemas/verifyMfaSignInPathSchema.ts";
import type { verifyMfaSignInHeadersSchema } from "../schemas/verifyMfaSignInHeadersSchema.ts";
import type { verifyMfaSignInRequestBodySchema } from "../schemas/verifyMfaSignInRequestBodySchema.ts";

/**
 * What `verifyMfaSignInHandler` reads from the request.
 */
export interface VerifyMfaSignInRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof verifyMfaSignInPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof verifyMfaSignInHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof verifyMfaSignInRequestBodySchema>;
}
