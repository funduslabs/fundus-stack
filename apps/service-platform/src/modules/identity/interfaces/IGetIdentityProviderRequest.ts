import type { z } from "zod";
import type { getIdentityProviderPathSchema } from "../schemas/getIdentityProviderPathSchema.ts";
import type { getIdentityProviderQuerySchema } from "../schemas/getIdentityProviderQuerySchema.ts";

/**
 * What `getIdentityProviderHandler` reads from the request.
 */
export interface IGetIdentityProviderRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof getIdentityProviderPathSchema>;
  /** The validated query parameters. */
  readonly query: z.infer<typeof getIdentityProviderQuerySchema>;
}
