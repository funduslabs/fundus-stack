import { workerNumber } from "../workerNumber.ts";

/**
 * The domain of this worker's service containers on the run's network: the
 * platform, the gateway and their replicas are `<name>.w<worker>.test.internal`,
 * so that the names of the workers sharing the network differ and the
 * certificates of the worker's internal authority, made out to
 * `*.w<worker>.test.internal`, serve all of its containers.
 */
export function networkDomain(): string {
  return `w${workerNumber()}.test.internal`;
}
