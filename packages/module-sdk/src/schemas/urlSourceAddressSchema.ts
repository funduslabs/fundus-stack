import { z } from "zod";
import { isOwnOriginPath } from "../isOwnOriginPath.ts";

/**
 * One address of a URL source: its `name` and `description` in the list, the
 * `url` that is saved, whether it `canBeChosen` (else it is greyed out), and
 * the `managePath`, the path on the tenant's origin where it is managed.
 */
export const urlSourceAddressSchema: z.ZodObject<{
  name: z.ZodString;
  description: z.ZodOptional<z.ZodString>;
  url: z.ZodString;
  canBeChosen: z.ZodBoolean;
  managePath: z.ZodOptional<z.ZodString>;
}> = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  url: z.string().min(1),
  canBeChosen: z.boolean(),
  managePath: z.string().refine(isOwnOriginPath).optional(),
});
