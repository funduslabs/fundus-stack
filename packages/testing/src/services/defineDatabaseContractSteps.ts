import { defineDatabaseSteps } from "./defineDatabaseSteps.ts";
import { defineDeletionSteps } from "./defineDeletionSteps.ts";
import type { IContractSteps } from "../interfaces/IContractSteps.ts";

/**
 * Registers the steps of the contract features that read the service's
 * database directly, `dataIsolation` and `deletion`, which a service runs
 * as database tests (policy 06 § 6.6) in its `test:database`, not with its
 * service tests. Call it once from a step file of the database tests, next
 * to `defineContractSteps`.
 *
 * @param options - The same options as for `defineContractSteps`; the
 *   features need `database`, and `deletion` also `deletion` and `webhookEndpoint`.
 */
export function defineDatabaseContractSteps(options: IContractSteps): void {
  defineDatabaseSteps(options);
  defineDeletionSteps(options);
}
