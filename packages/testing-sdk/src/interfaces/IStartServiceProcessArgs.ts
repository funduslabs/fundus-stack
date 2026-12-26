/**
 * What `startServiceProcess` needs to start a service from its build output.
 */
export interface IStartServiceProcessArgs {
  /** The service's build output, e.g. `<app>/.output/server/index.mjs`. */
  readonly entry: string;
  /** Working directory of the process, e.g. the service's app folder. */
  readonly workingDirectory: string;
  /** Port the service listens on (`PORT`). */
  readonly port: number;
  /** Further environment variables, e.g. `FUNDUS_CONFIG`. */
  readonly environment: Readonly<Record<string, string>>;
  /** Folder of the run's files (log file). */
  readonly runDirectory: string;
  /** Folder where the process writes V8 coverage (`NODE_V8_COVERAGE`). */
  readonly v8CoverageDirectory: string;
  /** Name of the process for its log file `<name>.log`; `service` when absent. */
  readonly name?: string;
  /** Whether the service serves HTTPS, e.g. with mutual TLS; its liveness is then probed over HTTPS. */
  readonly isTls?: boolean;
  /**
   * Path of the service's liveness check, `/api/<slug>/v<N>/health/live`
   * (policy 08 § 8.2 (3)); `/health/live` when absent.
   */
  readonly livenessPath?: string;
}
