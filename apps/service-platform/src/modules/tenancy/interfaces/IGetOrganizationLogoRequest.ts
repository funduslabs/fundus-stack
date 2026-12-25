import type { z } from "zod";
import type { getOrganizationLogoQuerySchema } from "../schemas/getOrganizationLogoQuerySchema.ts";

/**
 * What `getOrganizationLogoHandler` reads from the request.
 */
export interface IGetOrganizationLogoRequest {
  /** The validated query parameters. */
  readonly query: z.infer<typeof getOrganizationLogoQuerySchema>;
}
