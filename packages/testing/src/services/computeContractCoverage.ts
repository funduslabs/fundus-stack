import type { IApiOperation } from "../interfaces/IApiOperation.ts";
import type { IContractCoverage } from "../interfaces/IContractCoverage.ts";
import type { ICheckContractCoverageArgs } from "../interfaces/ICheckContractCoverageArgs.ts";
import type { IContractRecords } from "../interfaces/IContractRecords.ts";

/** By default an operation addresses a tenant's resource when it has a path parameter and requires credentials. */
const isPathResourceWithCredentials = (operation: IApiOperation): boolean =>
  operation.path.includes("{") && operation.security.length > 0;

/**
 * Which tenant resource operations no two-tenant probe called, and which
 * were probed.
 */
export function computeContractCoverage(
  input: Pick<ICheckContractCoverageArgs, "isTenantResourceOperation">,
  records: IContractRecords,
): IContractCoverage {
  const isTenantResource = input.isTenantResourceOperation ?? isPathResourceWithCredentials;
  const probed = new Set(records.probes.map((probe) => probe.operationId));
  const tenantResources = records.operations
    .filter(isTenantResource)
    .map((operation) => operation.operationId);
  return {
    unprobedOperations: tenantResources.filter((operationId) => !probed.has(operationId)).toSorted(),
    probedOperations: tenantResources.filter((operationId) => probed.has(operationId)).toSorted(),
  };
}
