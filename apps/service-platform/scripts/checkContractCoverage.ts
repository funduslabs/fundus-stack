/**
 * @file The run-level part of the contract tests, run
 * after Cucumber by `pnpm test:features`: every operation that addresses a
 * tenant's resource by path was probed from another organization. That a
 * scenario shows each declared event is `pnpm features:check`'s part.
 * The tenant resource operations are those served on a tenant host with a
 * path parameter, except the permission and product catalogues, the OAuth
 * metadata and the deletion confirmations (their parameter is an event type),
 * whose ids are the same in every organization.
 */
import { type IApiOperation } from "@fundusstack/testing-sdk/coverage";
import { checkContractCoverage } from "@fundusstack/testing-sdk/contract";
import { coverageDirectory } from "../test/support/coverageDirectory.ts";

/** Paths whose parameter names something every organization shares. */
const SHARED_PATHS = [
  "/.well-known/",
  "/api/platform/v1/deletion-confirmations/",
  "/api/platform/v1/organization/permissions/",
  "/api/platform/v1/organization/products/",
];

/** Whether an operation addresses a resource of one organization by path. */
const isTenantResourceOperation = (operation: IApiOperation): boolean =>
  operation.servers.includes("https://{tenantHost}") &&
  operation.path.includes("{") &&
  !SHARED_PATHS.some((prefix) => operation.path.startsWith(prefix));

const gate = checkContractCoverage({ coverageDirectory, isTenantResourceOperation });
console.log(gate.report);
if (!gate.hasPassed) process.exitCode = 1;
