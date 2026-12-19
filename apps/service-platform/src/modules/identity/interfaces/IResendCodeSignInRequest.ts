import type { z } from "zod";
import type { resendCodeSignInPathSchema } from "../schemas/resendCodeSignInPathSchema.ts";
import type { resendCodeSignInHeadersSchema } from "../schemas/resendCodeSignInHeadersSchema.ts";

/**
 * What `resendCodeSignInHandler` reads from the request.
 */
export interface IResendCodeSignInRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof resendCodeSignInPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof resendCodeSignInHeadersSchema>;
}
