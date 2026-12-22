import type { InferSelectModel } from "drizzle-orm";
import type { registryAddressCertificateAuthority } from "../tables/registryAddressCertificateAuthority.ts";

/**
 * The certificate authority of an address of a tenant, as stored.
 */
export interface IAddressCertificateAuthority extends InferSelectModel<
  typeof registryAddressCertificateAuthority
> {}
