import type { z } from "zod";
import type { createSignInHeadersSchema } from "../schemas/createSignInHeadersSchema.ts";
import type { signInsCreateDocumentSchema } from "../schemas/signInsCreateDocumentSchema.ts";

/**
 * What `createSignInHandler` reads from the request.
 */
export interface CreateSignInRequest {
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof createSignInHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof signInsCreateDocumentSchema>;
}
