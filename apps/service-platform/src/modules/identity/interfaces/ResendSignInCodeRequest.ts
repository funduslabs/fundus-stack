import type { z } from "zod";
import type { resendSignInCodePathSchema } from "../schemas/resendSignInCodePathSchema.ts";
import type { resendSignInCodeHeadersSchema } from "../schemas/resendSignInCodeHeadersSchema.ts";

/**
 * What `resendSignInCodeHandler` reads from the request.
 */
export interface ResendSignInCodeRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof resendSignInCodePathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof resendSignInCodeHeadersSchema>;
}
