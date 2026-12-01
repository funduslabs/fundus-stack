import type { z } from "zod";
import type { verifySignInEmailCodePathSchema } from "../schemas/verifySignInEmailCodePathSchema.ts";
import type { verifySignInEmailCodeHeadersSchema } from "../schemas/verifySignInEmailCodeHeadersSchema.ts";
import type { verifySignInEmailCodeRequestBodySchema } from "../schemas/verifySignInEmailCodeRequestBodySchema.ts";

/**
 * What `verifySignInEmailCodeHandler` reads from the request.
 */
export interface VerifySignInEmailCodeRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof verifySignInEmailCodePathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof verifySignInEmailCodeHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof verifySignInEmailCodeRequestBodySchema>;
}
