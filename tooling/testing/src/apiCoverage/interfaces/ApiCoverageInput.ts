import type { OperationDefinition } from "@fundusstack/server";

/**
 * The route table and the folder of a service's test run.
 */
export interface ApiCoverageInput {
  /** The generated route table `operations` of the service. */
  readonly operations: Readonly<Record<string, OperationDefinition>>;
  /** The service's `coverage/` folder; recorded calls go to `api/`, the V8 coverage of the service to `v8/`. */
  readonly coverageDirectory: string;
}
