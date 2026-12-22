import { sql, type SQL } from "drizzle-orm";
import { registryAddressCertificateAuthority } from "../../../tables/registryAddressCertificateAuthority.ts";

/**
 * The sort expressions of certificate authorities of addresses; timestamps in milliseconds, the
 * precision of cursors. `id` breaks ties.
 *
 * @returns The expressions by field.
 */
export function addressCertificateAuthoritySortColumns(): Readonly<Record<string, SQL>> {
  return {
    origin: sql`${registryAddressCertificateAuthority.origin}`,
    createdAt: sql`date_trunc('milliseconds', ${registryAddressCertificateAuthority.createdAt})`,
    id: sql`${registryAddressCertificateAuthority.id}::text`,
  };
}
