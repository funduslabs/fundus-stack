import type { z } from "zod";
import type { enrollSignInMfaPathSchema } from "../schemas/enrollSignInMfaPathSchema.ts";
import type { enrollSignInMfaHeadersSchema } from "../schemas/enrollSignInMfaHeadersSchema.ts";
import type { enrollSignInMfaRequestBodySchema } from "../schemas/enrollSignInMfaRequestBodySchema.ts";

/**
 * What `enrollSignInMfaHandler` reads from the request.
 */
export interface EnrollSignInMfaRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof enrollSignInMfaPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof enrollSignInMfaHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof enrollSignInMfaRequestBodySchema>;
}
