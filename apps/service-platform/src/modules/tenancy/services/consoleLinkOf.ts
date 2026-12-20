import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * A link to a page of the operators' console on the operator address, with
 * the scheme of the public addresses (`publicScheme`). The console serves
 * these addresses as a contract: `/tenants/<tenantId>` for a tenant,
 * `/tenants/<tenantId>/products/<slug>` for a product of a tenant, and
 * `/deletions` for every pending deletion.
 *
 * @param path - The console's path, starting with `/`.
 * @returns The link, or `undefined` without `platform.operatorAddress`.
 */
export function consoleLinkOf(path: string): string | undefined {
  const { publicScheme, operatorAddress } = usePlatformConfig();
  return operatorAddress === undefined ? undefined : `${publicScheme}://${operatorAddress}${path}`;
}
