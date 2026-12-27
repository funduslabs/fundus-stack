import type { IMailpitEndpoint } from "@fundusstack/testing-sdk/environment";
import type { StartedTestContainer } from "testcontainers";

/** A Mailpit of the run: its API for the steps, its name on the network for the service. */
export interface IMailServer {
  /** Where the steps reach it. */
  readonly endpoint: IMailpitEndpoint;
  /** Its name on the run's network. */
  readonly host: string;
  /** The container. */
  readonly container: StartedTestContainer;
}
