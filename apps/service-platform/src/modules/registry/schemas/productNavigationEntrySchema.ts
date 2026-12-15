import { z } from "zod";
import { localizedTextSchema } from "./localizedTextSchema.ts";

/**
 * The OpenAPI component `ProductNavigationEntry`.
 */
export const productNavigationEntrySchema = z.object({
  id: z.string(),
  label: localizedTextSchema,
  /** Absolute, below `/<slug>`. */
  path: z.string(),
  /** A name of the `@fundusstack/ui` icon set. */
  icon: z.string(),
  get children() {
    return z.array(productNavigationEntrySchema);
  },
});
