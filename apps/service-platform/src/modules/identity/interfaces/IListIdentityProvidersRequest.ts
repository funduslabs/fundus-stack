import type { z } from "zod";
import type { listIdentityProvidersQuerySchema } from "../schemas/listIdentityProvidersQuerySchema.ts";

/**
 * What `listIdentityProvidersHandler` reads from the request.
 */
export interface IListIdentityProvidersRequest {
  /** The validated query parameters. */
  readonly query: z.infer<typeof listIdentityProvidersQuerySchema>;
}
