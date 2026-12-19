import type { z } from "zod";
import type { verifyEmailCodeSignInPathSchema } from "../schemas/verifyEmailCodeSignInPathSchema.ts";
import type { verifyEmailCodeSignInHeadersSchema } from "../schemas/verifyEmailCodeSignInHeadersSchema.ts";
import type { verifyEmailCodeSignInRequestBodySchema } from "../schemas/verifyEmailCodeSignInRequestBodySchema.ts";

/**
 * What `verifyEmailCodeSignInHandler` reads from the request.
 */
export interface IVerifyEmailCodeSignInRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof verifyEmailCodeSignInPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof verifyEmailCodeSignInHeadersSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof verifyEmailCodeSignInRequestBodySchema>;
}
