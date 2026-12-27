import { z } from "zod";
import { serviceSlugSchema } from "./serviceSlugSchema.ts";

/**
 * zod schema of one module in `platform.modules` of `fundus.config.yaml`: a
 * module of the installation that belongs to no product, such as an extension
 * module without a service. It is in the module list of every tenant.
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
});
