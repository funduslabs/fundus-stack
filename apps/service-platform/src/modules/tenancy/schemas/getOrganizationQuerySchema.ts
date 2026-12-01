import { z } from "zod";

/**
 * Query parameters of `getOrganization` (`GET /organization`).
 */
export const getOrganizationQuerySchema = z.object({
  /** Sparse fieldset of the organization, e.g. `name,slug`. */
  "fields[organizations]": z.string().optional(),
});
