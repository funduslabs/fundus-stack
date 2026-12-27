import { z } from "zod";
import { serviceSlugSchema } from "./serviceSlugSchema.ts";
import { serviceUrlSchema } from "./serviceUrlSchema.ts";

/**
 * zod schema of one module in `platform.modules` of `fundus.config.yaml`: a
 * module of the installation that belongs to no product, such as an extension
 * module. It is in the module list of every tenant.
 */
export const moduleConfigSchema = z.object({
  /** The slug of the module's configuration, below which the module proxy serves its files (`/_modules/<slug>/`). */
  slug: serviceSlugSchema,
  /** The name the administration shows, in English. */
  name: z.string().min(1).max(100),
  /** What the module adds, in English. */
  description: z.string().max(500).default(""),
  /** Base URL of the module's server, `https` (also `http` on a loopback name for development). */
  url: z.url(),
  /**
   * Base URL of the module's own service, if it has one: `service-proxy`
   * forwards `/api/<slug>/…` of every tenant there, with a JWT whose `aud` is
   * the slug. The path below `/api/<slug>` is appended.
   */
  origin: serviceUrlSchema.optional(),
});
