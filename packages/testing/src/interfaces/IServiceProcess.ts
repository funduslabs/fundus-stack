/**
 * The service under test, running as a real process from its build output.
 */
export interface IServiceProcess {
  /** Port on 127.0.0.1 the service listens on. */
  readonly port: number;
  /** File that receives the service's stdout and stderr (JSON log lines). */
  readonly logFile: string;
  /** Stops the process with `SIGTERM` and waits until it has exited. */
  readonly stop: () => Promise<void>;
}
