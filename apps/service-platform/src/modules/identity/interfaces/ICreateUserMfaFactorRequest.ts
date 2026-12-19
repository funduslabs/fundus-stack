import type { z } from "zod";
import type { createUserMfaFactorHeadersSchema } from "../schemas/createUserMfaFactorHeadersSchema.ts";
import type { mfaFactorsCreateDocumentSchema } from "../schemas/mfaFactorsCreateDocumentSchema.ts";

/**
 * What `createUserMfaFactorHandler` reads from the request.
 */
export interface ICreateUserMfaFactorRequest {
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof createUserMfaFactorHeadersSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof mfaFactorsCreateDocumentSchema>;
}
