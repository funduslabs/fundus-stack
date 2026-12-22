import { z } from "zod";
import { urlSourceAddressSchema } from "./urlSourceAddressSchema.ts";

/**
 * What a URL source loads. A URL at or below one of the `baseUrls` belongs to
 * the source even when none of its `addresses` has it.
 */
export const urlSourceContentSchema: z.ZodObject<{
  addresses: z.ZodReadonly<z.ZodArray<typeof urlSourceAddressSchema>>;
  baseUrls: z.ZodOptional<z.ZodReadonly<z.ZodArray<z.ZodString>>>;
}> = z.object({
  addresses: z.array(urlSourceAddressSchema).readonly(),
  baseUrls: z.array(z.string()).readonly().optional(),
});
