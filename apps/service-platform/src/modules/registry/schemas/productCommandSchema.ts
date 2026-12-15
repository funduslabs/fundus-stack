import { z } from "zod";
import { localizedTextSchema } from "./localizedTextSchema.ts";

/**
 * The OpenAPI component `ProductCommand`.
 */
export const productCommandSchema = z.object({
  id: z.string(),
  label: localizedTextSchema,
  /** Absolute, below `/<slug>`. */
  path: z.string(),
  /** The host opens `path` with `?action=<action>`. */
  action: z.string().optional(),
  /** A name of the `@fundusstack/ui` icon set. */
  icon: z.string(),
  /** Further words the search matches. */
  keywords: localizedTextSchema.optional(),
});
