import type { z } from "zod";
import type { deleteIdentityProviderPathSchema } from "../schemas/deleteIdentityProviderPathSchema.ts";
import type { deleteIdentityProviderHeadersSchema } from "../schemas/deleteIdentityProviderHeadersSchema.ts";

/**
 * What `deleteIdentityProviderHandler` reads from the request.
 */
export interface IDeleteIdentityProviderRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof deleteIdentityProviderPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof deleteIdentityProviderHeadersSchema>;
}
