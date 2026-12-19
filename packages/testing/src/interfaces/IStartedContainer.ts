import type { StartedTestContainer } from "testcontainers";

/**
 * One started infrastructure container and how to reach it.
 */
export interface IStartedContainer<TEndpoint> {
  /** The container, stopped at the end of the run. */
  readonly container: StartedTestContainer;
  /** Host, ports and credentials for the service and the steps. */
  readonly endpoint: TEndpoint;
}
