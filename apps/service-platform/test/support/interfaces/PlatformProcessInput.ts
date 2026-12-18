import type { StartedNetwork } from "testcontainers";

/**
 * What `startService` needs to start a container of the platform.
 */
export interface PlatformProcessInput {
  /** Port the service listens on, in its container and on the host. */
  readonly port: number;
  /** Further ports of the container the host reaches, e.g. its Prometheus endpoint. */
  readonly extraPorts?: readonly number[];
  /** Path of the generated test `fundus.config.yaml`. */
  readonly configFile: string;
  /** Folder of the run's files (log file). */
  readonly runDirectory: string;
  /** The run's network. */
  readonly network: StartedNetwork;
  /** Name of the container on the network and of its log file `<name>.log`; `service` when absent. */
  readonly name?: string;
  /** Whether it serves HTTPS (`platform.http.tls`). */
  readonly isTls?: boolean;
}
