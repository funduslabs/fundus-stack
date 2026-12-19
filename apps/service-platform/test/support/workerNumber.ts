/**
 * The number of this Cucumber worker (`CUCUMBER_WORKER_ID`), 0 when the
 * run has one: it keeps the workers' containers, database and Valkey keys
 * apart on the run's shared infrastructure.
 */
export function workerNumber(): number {
  return Number(process.env["CUCUMBER_WORKER_ID"] ?? "0");
}
