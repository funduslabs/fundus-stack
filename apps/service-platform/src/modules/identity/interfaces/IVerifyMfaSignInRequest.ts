import type { z } from "zod";
import type { verifyMfaSignInPathSchema } from "../schemas/verifyMfaSignInPathSchema.ts";
import type { verifyMfaSignInHeadersSchema } from "../schemas/verifyMfaSignInHeadersSchema.ts";
import type { verifyMfaSignInRequestBodySchema } from "../schemas/verifyMfaSignInRequestBodySchema.ts";

/**
 * What `verifyMfaSignInHandler` reads from the request.
 */
export interface IVerifyMfaSignInRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof verifyMfaSignInPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof verifyMfaSignInHeadersSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof verifyMfaSignInRequestBodySchema>;
}
