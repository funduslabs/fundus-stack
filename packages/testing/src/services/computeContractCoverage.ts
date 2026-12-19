import type { IApiOperation } from "../interfaces/IApiOperation.ts";
import type { IContractCoverage } from "../interfaces/IContractCoverage.ts";
import type { ICheckContractCoverageArgs } from "../interfaces/ICheckContractCoverageArgs.ts";
import type { IContractRecords } from "../interfaces/IContractRecords.ts";

/** By default an operation addresses a tenant's resource when it has a path parameter and requires credentials. */
const isPathResourceWithCredentials = (operation: IApiOperation): boolean =>
  operation.path.includes("{") && operation.security.length > 0;

/**
 * Which tenant resource operations no two-tenant probe called, and which
 * operations that declare events answered `2xx` (by the outbox checks or
 * the API calls recorded for the coverage gate) without ever writing one,
 * so a run without outbox checks cannot pass by checking nothing.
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
  const withEvents = new Set(
    records.events.filter((check) => check.written.length > 0).map((check) => check.operationId),
  );
  const declaring = new Set(
    records.operations
      .filter((operation) => (operation.events?.length ?? 0) > 0)
      .map((operation) => operation.operationId),
  );
  const succeeded = records.calls
    .filter((call) => call.status >= 200 && call.status < 300 && declaring.has(call.operationId ?? ""))
    .map((call) => call.operationId ?? "");
  const checked = new Set([...records.events.map((check) => check.operationId), ...succeeded]);
  return {
    unprobedOperations: tenantResources.filter((operationId) => !probed.has(operationId)).toSorted(),
    probedOperations: tenantResources.filter((operationId) => probed.has(operationId)).toSorted(),
    operationsWithoutEvents: [...checked].filter((operationId) => !withEvents.has(operationId)).toSorted(),
    operationsWithEvents: [...withEvents].toSorted(),
  };
}
