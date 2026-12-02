import { z } from "zod";

/**
 * The OpenAPI component `ProductModule`.
 */
export const productModuleSchema = z.object({
  /** Module Federation name, `fundus_<namespace>`. */
  remoteName: z.string(),
  /** Path of the remote's `mf-manifest.json` below `/_modules/<slug>/<version>/`. */
  entry: z.string(),
});
