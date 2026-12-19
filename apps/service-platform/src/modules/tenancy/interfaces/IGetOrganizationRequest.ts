import type { z } from "zod";
import type { getOrganizationQuerySchema } from "../schemas/getOrganizationQuerySchema.ts";

/**
 * What `getOrganizationHandler` reads from the request.
 */
export interface IGetOrganizationRequest {
  /** The validated query parameters. */
  readonly query: z.infer<typeof getOrganizationQuerySchema>;
}
