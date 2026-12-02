import { z } from "zod";
import { navigationItemSchema } from "./navigationItemSchema.ts";

/** A navigation entry of the manifest, with at most one level of children. */
export const navigationEntrySchema = navigationItemSchema.extend({
  /** Entries below this one; they have no children of their own. */
  children: z.array(navigationItemSchema).optional(),
});
