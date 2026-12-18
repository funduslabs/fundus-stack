import { z } from "zod";
import { secretProviderAddressOf } from "../services/secretProviderAddressOf.ts";

/**
 * zod schema of the secret provider section of the installation's
 * configuration: its `address` and an optional `timeout` in milliseconds.
 */
export const secretProviderSchema: z.ZodObject<
  {
    address: z.ZodString;
    timeout: z.ZodOptional<z.ZodInt>;
  },
  z.core.$strict
> = z.strictObject({
  address: z.string().refine((address) => secretProviderAddressOf(address).isOk, {
    message: "Must be an http or https URL without user info, query or fragment",
  }),
  timeout: z.int().positive().optional(),
});
