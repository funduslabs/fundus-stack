import { z } from "zod";
import { hostAddressSchema } from "./hostAddressSchema.ts";
import { serviceSlugSchema } from "./serviceSlugSchema.ts";
import { serviceUrlSchema } from "./serviceUrlSchema.ts";

/**
 * zod schema of one entry of `platform.serviceAddresses` of
 * `fundus.config.yaml`: a public address that leads to one service of the
 * installation and to nothing else, for people who have no tenant yet.
 * `service-gateway` forwards only the operations there that the service
 * declares `public` for this address, without any credential.
 */
export const serviceAddressConfigSchema = z.object({
  /** The public address, `host` or `host:port`. It belongs to no tenant and is not the operator address. */
  host: hostAddressSchema,
  /** Path segment at the address (`/api/<slug>/…`), the one the service's OpenAPI document names. */
  slug: serviceSlugSchema,
  /** Where the gateway sends the call; the service publishes its OpenAPI document at the root of this origin. */
  url: serviceUrlSchema,
});
