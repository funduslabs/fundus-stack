import type { StartedTestContainer } from "testcontainers";

/**
 * A service under test, running as a container of the image built from its
 * Dockerfile (policy 06 § 6.3 (1)).
 */
export interface IServiceContainer {
  /** Port the service listens on, inside the container and on the host alike. */
  readonly port: number;
  /** Name of the container on its network (`<name>` or `<name>.<domain>`): other containers reach the service at `<host>:<port>`. */
  readonly host: string;
  /** File that receives the service's stdout and stderr (JSON log lines). */
  readonly logFile: string;
  /** The container. */
  readonly container: StartedTestContainer;
  /** Stops the container with `SIGTERM` and waits until it has exited. */
  readonly stop: () => Promise<void>;
}
