import { z } from "zod";

/**
 * An address of the installation, of a tenant or of the operators: a lower-case host name made of DNS labels
 * with an optional port, as in the `Host` header (`acme.example.com`,
 * `localhost:3000`).
 */
export const hostAddressSchema = z
  .string()
  .max(253)
  .regex(/^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)*(:[1-9][0-9]{0,4})?$/u)
  .refine((address) => Number(address.split(":")[1] ?? 1) <= 65_535, "The port must be at most 65535.");
