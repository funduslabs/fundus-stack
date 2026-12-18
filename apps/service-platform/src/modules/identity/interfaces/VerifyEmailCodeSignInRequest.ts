import type { z } from "zod";
import type { verifyEmailCodeSignInPathSchema } from "../schemas/verifyEmailCodeSignInPathSchema.ts";
import type { verifyEmailCodeSignInHeadersSchema } from "../schemas/verifyEmailCodeSignInHeadersSchema.ts";
import type { verifyEmailCodeSignInRequestBodySchema } from "../schemas/verifyEmailCodeSignInRequestBodySchema.ts";

/**
 * What `verifyEmailCodeSignInHandler` reads from the request.
 */
export interface VerifyEmailCodeSignInRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof verifyEmailCodeSignInPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof verifyEmailCodeSignInHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof verifyEmailCodeSignInRequestBodySchema>;
}
