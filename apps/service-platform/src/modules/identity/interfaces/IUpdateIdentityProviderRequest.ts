import type { z } from "zod";
import type { updateIdentityProviderPathSchema } from "../schemas/updateIdentityProviderPathSchema.ts";
import type { updateIdentityProviderHeadersSchema } from "../schemas/updateIdentityProviderHeadersSchema.ts";
import type { identityProvidersUpdateDocumentSchema } from "../schemas/identityProvidersUpdateDocumentSchema.ts";

/**
 * What `updateIdentityProviderHandler` reads from the request.
 */
export interface IUpdateIdentityProviderRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof updateIdentityProviderPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof updateIdentityProviderHeadersSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof identityProvidersUpdateDocumentSchema>;
}
