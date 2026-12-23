import { z } from "zod";

/**
 * An address of a mail and its optional display name. The address is only
 * checked for one `@` and no white space: what a provider accepts is its own
 * decision, not the platform's.
 */
export const mailAddressSchema: z.ZodObject<{ address: z.ZodString; name: z.ZodOptional<z.ZodString> }> =
  z.object({
    address: z
      .string()
      .min(3)
      .max(254)
      .regex(/^[^@\s]+@[^@\s]+$/u),
    name: z.string().min(1).max(256).optional(),
  });
