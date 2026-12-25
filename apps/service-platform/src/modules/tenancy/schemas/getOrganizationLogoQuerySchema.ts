import { z } from "zod";

/**
 * Query parameters of `getOrganizationLogo` (`GET /organization/logo`).
 */
export const getOrganizationLogoQuerySchema = z.object({
  /** Sparse fieldset of the logo, e.g. `background`. */
  "fields[logos]": z.string().optional(),
});
