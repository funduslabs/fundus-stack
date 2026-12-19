import { z } from "zod";

/**
 * The `emailDomains` of an identity provider in a request: lower-case
 * domain names (`example.com`), at most 50.
 */
export const identityProviderEmailDomainsSchema = z
  .array(
    z
      .string()
      .max(253)
      .regex(/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/u),
  )
  .max(50);
