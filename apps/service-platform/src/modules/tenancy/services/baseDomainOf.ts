import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import { isLabelOfDomain } from "../../../services/isLabelOfDomain.ts";

/**
 * The domain a tenant shares with others: `platform.baseDomain` or
 * `platform.demos.baseDomain`, whichever its address is directly below.
 *
 * @param host - The address of the tenant.
 * @returns The domain, or `undefined` for a tenant with an address of its own.
 */
export function baseDomainOf(host: string): string | undefined {
  const { baseDomain, demos } = usePlatformConfig();
  return [demos.baseDomain, baseDomain].find(
    (domain) => domain !== undefined && isLabelOfDomain(host, domain),
  );
}
