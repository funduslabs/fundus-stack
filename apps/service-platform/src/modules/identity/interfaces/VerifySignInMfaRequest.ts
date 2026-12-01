import type { z } from "zod";
import type { verifySignInMfaPathSchema } from "../schemas/verifySignInMfaPathSchema.ts";
import type { verifySignInMfaHeadersSchema } from "../schemas/verifySignInMfaHeadersSchema.ts";
import type { verifySignInMfaRequestBodySchema } from "../schemas/verifySignInMfaRequestBodySchema.ts";

/**
 * What `verifySignInMfaHandler` reads from the request.
 */
export interface VerifySignInMfaRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof verifySignInMfaPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof verifySignInMfaHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof verifySignInMfaRequestBodySchema>;
}
