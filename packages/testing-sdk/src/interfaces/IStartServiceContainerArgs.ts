import type { StartedNetwork } from "testcontainers";

/**
 * What `startServiceContainer` needs to start a service from its image.
 */
export interface IStartServiceContainerArgs {
  /** The image, e.g. the tag `buildServiceImage` built. */
  readonly image: string;
  /** The network of the test run; the container joins it under its name. */
  readonly network: StartedNetwork;
  /** Port the service listens on (`PORT`); the host reaches it on the same port. */
  readonly port: number;
  /** Further ports of the container the host reaches on the same port, e.g. a Prometheus endpoint. */
  readonly extraPorts?: readonly number[];
  /** Further environment variables, e.g. `FUNDUS_CONFIG`. */
  readonly environment: Readonly<Record<string, string>>;
  /**
   * Files and folders of the host copied to the same path in the container,
   * readable by every user: the configuration and the files it names.
   */
  readonly files: readonly string[];
  /** Folder of the run's files (log file). */
  readonly runDirectory: string;
  /** Name of the container on the network and of its log file `<name>.log`; `service` when absent. */
  readonly name?: string;
  /**
   * Domain appended to the name on the network (`<name>.<domain>`), so that
   * one certificate with the name `*.<domain>` serves every container of it.
   */
  readonly domain?: string;
  /** Whether the service serves HTTPS, e.g. with mutual TLS; its liveness is then probed over HTTPS. */
  readonly isTls?: boolean;
  /**
   * Path of the service's liveness check, `/api/<slug>/v<N>/health/live`
   * (policy 08 § 8.2 (3)); `/health/live` when absent.
   */
  readonly livenessPath?: string;
}
