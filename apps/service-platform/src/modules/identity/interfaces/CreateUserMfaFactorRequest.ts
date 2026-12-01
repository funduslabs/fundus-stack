import type { z } from "zod";
import type { createUserMfaFactorPathSchema } from "../schemas/createUserMfaFactorPathSchema.ts";
import type { createUserMfaFactorHeadersSchema } from "../schemas/createUserMfaFactorHeadersSchema.ts";
import type { mfaFactorsCreateDocumentSchema } from "../schemas/mfaFactorsCreateDocumentSchema.ts";

/**
 * What `createUserMfaFactorHandler` reads from the request.
 */
export interface CreateUserMfaFactorRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof createUserMfaFactorPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof createUserMfaFactorHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof mfaFactorsCreateDocumentSchema>;
}
