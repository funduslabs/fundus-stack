import type { ApiOperation } from "../apiCoverage/interfaces/ApiOperation.ts";
import type { ContractCoverage } from "./interfaces/ContractCoverage.ts";
import type { ContractCoverageInput } from "./interfaces/ContractCoverageInput.ts";
import type { ContractRecords } from "./interfaces/ContractRecords.ts";

/** By default an operation addresses a tenant's resource when it has a path parameter and requires credentials. */
const isPathResourceWithCredentials = (operation: ApiOperation): boolean =>
  operation.path.includes("{") && operation.security.length > 0;

/**
 * Which tenant resource operations no two-tenant probe called, and which
 * operations that declare events answered `2xx` without ever writing one.
 */
export function computeContractCoverage(
  input: Pick<ContractCoverageInput, "isTenantResourceOperation">,
  records: ContractRecords,
): ContractCoverage {
  const isTenantResource = input.isTenantResourceOperation ?? isPathResourceWithCredentials;
  const probed = new Set(records.probes.map((probe) => probe.operationId));
  const tenantResources = records.operations
    .filter(isTenantResource)
    .map((operation) => operation.operationId);
  const withEvents = new Set(
    records.events.filter((check) => check.written.length > 0).map((check) => check.operationId),
  );
  const checked = new Set(records.events.map((check) => check.operationId));
  return {
    unprobedOperations: tenantResources.filter((operationId) => !probed.has(operationId)).toSorted(),
    probedOperations: tenantResources.filter((operationId) => probed.has(operationId)).toSorted(),
    operationsWithoutEvents: [...checked].filter((operationId) => !withEvents.has(operationId)).toSorted(),
    operationsWithEvents: [...withEvents].toSorted(),
  };
}
