import { z } from "zod";

/**
 * zod schema of what `service-platform` answers to `X-Fundus-Lookup:
 * module-checks`: every customer module of the tenant, active or switched
 * off, with the address of its server.
 */
export const moduleCheckLookupAnswerSchema = z.object({
  /** The customer modules of the tenant, in the order of their registration. */
  modules: z.array(
    z.object({
      /** Slug, `x-…`, unique in the tenant. */
      slug: z.string().min(1),
      /** Base URL of the module's server. */
      url: z.url(),
    }),
  ),
});
