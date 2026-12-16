/**
 * What `startService` needs to start a platform process.
 */
export interface PlatformProcessInput {
  /** Port the service listens on. */
  readonly port: number;
  /** Path of the generated test `fundus.config.yaml`. */
  readonly configFile: string;
  /** Folder of the run's files (log file). */
  readonly runDirectory: string;
  /** Folder where the process writes V8 coverage (`NODE_V8_COVERAGE`). */
  readonly v8CoverageDirectory: string;
  /** Name of the process for its log file `<name>.log`; `service` when absent. */
  readonly name?: string;
  /** Whether it serves HTTPS (`platform.http.tls`). */
  readonly isTls?: boolean;
}
