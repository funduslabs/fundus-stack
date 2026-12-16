import type { ProductCredentials } from "../interfaces/ProductCredentials.ts";
import type { ProductCredentialsInput } from "../interfaces/ProductCredentialsInput.ts";
import { createServiceCredentials } from "./createServiceCredentials.ts";

/**
 * The credentials of a product for its own work with the platform:
 * `createServiceCredentials(…).forTenant(tenantId)` with the product's
 * client secret.
 *
 * @deprecated Use `createServiceCredentials`, which also exchanges tokens,
 * names other receivers and signs with `private_key_jwt`.
 */
export function createProductCredentials(input: ProductCredentialsInput): ProductCredentials {
  const credentials = createServiceCredentials({
    platformUrl: input.platformUrl,
    serviceSlug: input.productSlug,
    authentication: { clientSecret: input.clientSecret },
    ...(input.renewBeforeExpiry === undefined ? {} : { renewBeforeExpiry: input.renewBeforeExpiry }),
    ...(input.fetch === undefined ? {} : { fetch: input.fetch }),
  });
  return { forTenant: (tenantId) => credentials.forTenant(tenantId) };
}
