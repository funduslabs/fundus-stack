import type { z } from "zod";
import type { resendCodeSignInPathSchema } from "../schemas/resendCodeSignInPathSchema.ts";
import type { resendCodeSignInHeadersSchema } from "../schemas/resendCodeSignInHeadersSchema.ts";

/**
 * What `resendCodeSignInHandler` reads from the request.
 */
export interface ResendCodeSignInRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof resendCodeSignInPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof resendCodeSignInHeadersSchema>;
}
