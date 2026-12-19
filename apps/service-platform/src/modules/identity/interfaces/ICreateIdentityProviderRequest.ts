import type { z } from "zod";
import type { createIdentityProviderHeadersSchema } from "../schemas/createIdentityProviderHeadersSchema.ts";
import type { identityProvidersCreateDocumentSchema } from "../schemas/identityProvidersCreateDocumentSchema.ts";

/**
 * What `createIdentityProviderHandler` reads from the request.
 */
export interface ICreateIdentityProviderRequest {
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof createIdentityProviderHeadersSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof identityProvidersCreateDocumentSchema>;
}
