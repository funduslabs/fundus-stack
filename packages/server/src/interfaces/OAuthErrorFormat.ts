import type { z } from "zod";

/**
 * How the service's API document describes OAuth errors (RFC 6749 §5.2):
 * operations whose documented error responses use `schema` answer errors
 * as `{ error, error_description }`, with `error` one of `codes`.
 */
export interface OAuthErrorFormat {
  /** The generated schema of the OAuth error body, compared by identity. */
  readonly schema: z.ZodType;
  /** The error codes the document allows; any other code is sent as `invalid_request`. */
  readonly codes: readonly string[];
}
