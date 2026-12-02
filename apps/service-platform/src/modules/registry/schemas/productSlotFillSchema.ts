import { z } from "zod";
import { localizedTextSchema } from "./localizedTextSchema.ts";

/**
 * The OpenAPI component `ProductSlotFill`.
 */
export const productSlotFillSchema = z.object({
  /** `<slug>.<view>.<place>`. */
  slot: z.string(),
  /** The remote's exposed module. */
  expose: z.string(),
  label: localizedTextSchema.optional(),
  order: z.int(),
});
