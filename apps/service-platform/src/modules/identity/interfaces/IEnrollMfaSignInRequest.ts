import type { z } from "zod";
import type { enrollMfaSignInPathSchema } from "../schemas/enrollMfaSignInPathSchema.ts";
import type { enrollMfaSignInHeadersSchema } from "../schemas/enrollMfaSignInHeadersSchema.ts";
import type { enrollMfaSignInRequestBodySchema } from "../schemas/enrollMfaSignInRequestBodySchema.ts";

/**
 * What `enrollMfaSignInHandler` reads from the request.
 */
export interface IEnrollMfaSignInRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof enrollMfaSignInPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof enrollMfaSignInHeadersSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof enrollMfaSignInRequestBodySchema>;
}
