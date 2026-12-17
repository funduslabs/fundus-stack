import { z } from "zod";

/**
 * zod schema of what `service-platform` answers to `X-Fundus-Lookup: modules`:
 * the modules of the tenant in the order of the module list with the address
 * of each module's server, and the active local modules of the caller.
 */
export const moduleLookupAnswerSchema = z.object({
  /** The modules of the tenant, in the order of the module list. */
  modules: z.array(
    z.object({
      /** Slug, unique in the tenant. */
      slug: z.string().min(1),
      /** `installation` for a product or extension, `tenant` for a customer module. */
      source: z.enum(["installation", "tenant"]),
      /** Base URL of the module's server. */
      url: z.url(),
    }),
  ),
  /** The active local modules of the caller, only while they may develop modules. */
  localModules: z.array(
    z.object({
      /** Slug of the module it replaces or adds. */
      slug: z.string().min(1),
      /** Address on `localhost` or `127.0.0.1`, with a port. */
      url: z.url(),
    }),
  ),
});
