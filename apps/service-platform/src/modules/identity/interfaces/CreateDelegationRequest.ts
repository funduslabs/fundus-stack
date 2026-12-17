import type { z } from "zod";
import type { createDelegationHeadersSchema } from "../schemas/createDelegationHeadersSchema.ts";
import type { delegationsCreateDocumentSchema } from "../schemas/delegationsCreateDocumentSchema.ts";

/**
 * What `createDelegationHandler` reads from the request.
 */
export interface CreateDelegationRequest {
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof createDelegationHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof delegationsCreateDocumentSchema>;
}
